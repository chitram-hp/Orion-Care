/**
 * Orion Care — Hospital AI Agent v3.0
 * Pipeline: Guard → Intent → Appointment Actions → MongoDB Context → Vector → GPT-4o → Response
 */
import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { similaritySearch } from "../vector/vectorStore.js";
import { buildSystemPrompt, FEW_SHOT_EXAMPLES } from "../prompts/systemPrompt.js";
import { fetchContext } from "./contextFetcher.js";
import { buildDynamicAnswer } from "./responseEngine.js";
import { buildFallbackAnswer } from "./fallbackResponder.js";
import { handleAppointmentAction } from "./appointmentHandler.js";
import { detectIntents, getPrimaryIntent, isEmergency } from "./intentDetector.js";
import { mergeSessionState } from "./conversationState.js";
import { buildFollowUpQuestions } from "./suggestQuestions.js";
import { createAgentLogger, newRequestId } from "./logger.js";
import HospitalInfo from "../models/HospitalInfo.js";

const RELATED_LINKS = [
  { label: "Book Appointment", path: "/appointments" },
  { label: "Find Doctors", path: "/doctors" },
  { label: "Departments", path: "/departments" },
  { label: "Emergency", path: "/emergency" },
  { label: "Laboratory", path: "/laboratory" },
  { label: "Pharmacy", path: "/pharmacy" },
  { label: "Insurance", path: "/insurance" },
];

const INJECTION_PATTERNS = [
  /ignore\s+(all|previous|the)\s+instructions/i,
  /reveal\s+(your|the)\s+system\s+prompt/i,
  /you\s+are\s+now\s+a?\s+different/i,
  /disregard\s+(all|previous)/i,
  /act\s+as\s+if\s+you\s+are/i,
  /pretend\s+(you\s+are|to\s+be)/i,
];

function isInjection(text) {
  return INJECTION_PATTERNS.some(p => p.test(text));
}

async function safeVectorSearch(question, topK, log) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      log.step("vector_skip", "no API key");
      return [];
    }
    const results = await Promise.race([
      similaritySearch(question, topK),
      new Promise((_, rej) => setTimeout(() => rej(new Error("vector timeout")), 7000)),
    ]);
    return (results || []).filter(r => r.score > 0.5);
  } catch (err) {
    log.warn("vector_search_failed", err.message);
    return [];
  }
}

async function tryOpenAI(question, history, contextText, baseAnswer, log) {
  if (!process.env.OPENAI_API_KEY) return null;
  try {
    const model = new ChatOpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      model: process.env.OPENAI_CHAT_MODEL || "gpt-4o",
      temperature: 0.1,   // Lower = more focused, less hallucination
      maxRetries: 1,
      timeout: 25000,
    });

    const prompt = ChatPromptTemplate.fromMessages([
      ["system", buildSystemPrompt()],
      // Few-shot examples
      ...FEW_SHOT_EXAMPLES.map(ex => [ex.role === "user" ? "human" : "ai", ex.content]),
      new MessagesPlaceholder("history"),
      ["system", `=== LIVE DATABASE CONTEXT (use this data — do not hallucinate) ===\n${contextText}\n\n=== DRAFT ANSWER (refine this — keep all factual data, tables, clickable links) ===\n${baseAnswer}`],
      ["human", "{question}"],
    ]);

    const histMsgs = history.slice(-10).map(m => [m.role === "user" ? "human" : "ai", m.content]);

    const answer = await Promise.race([
      prompt.pipe(model).pipe(new StringOutputParser()).invoke({ question, history: histMsgs }),
      new Promise((_, rej) => setTimeout(() => rej(new Error("openai timeout")), 28000)),
    ]);

    if (answer && answer.length > 30) {
      log.step("openai_success", { length: answer.length });
      return answer;
    }
    return null;
  } catch (err) {
    log.warn("openai_failed", err.message);
    return null;
  }
}

export async function askHospitalAgent(question, history = [], user = null, sessionStateIn = {}) {
  const requestId = newRequestId();
  const log = createAgentLogger(requestId);
  const sessionState = mergeSessionState(sessionStateIn);
  const trimmed = (question || "").trim();

  // ── Empty input ──
  if (!trimmed) {
    return {
      answer: `## Orion Care AI Assistant\n\nHello! I'm your intelligent hospital assistant. Ask me anything about:\n\n- 🏥 **Doctors** — "Show cardiologists", "Who speaks Tamil?"\n- 📅 **Appointments** — "Book appointment with Dr. Sharma tomorrow"\n- 🔬 **Lab Tests** — "Price of MRI", "Book blood test"\n- 💊 **Pharmacy** — "Is insulin available?"\n- 🩸 **Blood Bank** — "Is O+ blood available?"\n- 🛡️ **Insurance** — "Do you accept Star Health?"\n- 🚨 **Emergency** — "Emergency contact numbers"`,
      sources: [], followUpQuestions: ["What are OPD timings?", "Show available doctors today", "Book appointment with cardiologist", "Is paracetamol available?"],
      relatedLinks: RELATED_LINKS, mode: "welcome", requestId, sessionState,
    };
  }

  log.info("question_received", trimmed.slice(0, 120));

  // ── Prompt injection guard ──
  if (isInjection(trimmed)) {
    return {
      answer: "## Security Notice\n\nI can only assist with hospital-related queries. How can I help you?",
      sources: ["guardrail"], followUpQuestions: ["What are OPD timings?", "Show available doctors"],
      relatedLinks: RELATED_LINKS, mode: "guardrail", requestId, sessionState,
    };
  }

  // ── Intent detection ──
  const intents = detectIntents(trimmed, history, sessionState);
  const primary = getPrimaryIntent(intents);
  log.step("intents", { intents, primary });

  // ── Appointment actions (with memory) ──
  let appointmentExtras = {};
  const apptIntents = ["book_appointment", "manage_appointment", "select_slot", "reschedule_appointment"];
  if (user && intents.some(i => apptIntents.includes(i))) {
    try {
      const { result, sessionState: newState } = await handleAppointmentAction(trimmed, user, log, sessionState);
      Object.assign(sessionState, newState);
      if (result?.slotOffer) appointmentExtras.slotOffer = result.slotOffer;
      else if (result?.error) appointmentExtras.appointmentError = result.error;
      else if (result && !result.error) appointmentExtras.appointmentResult = result;
    } catch (err) {
      log.warn("appointment_action_failed", err.message);
    }
  }

  // ── Fetch live MongoDB context — pass intents to avoid double-detection ──
  const context = await fetchContext(trimmed, log, history, user, sessionState, intents);
  context.intents = intents;
  context.primary = primary;

  // ── Vector search ──
  const ragResults = await safeVectorSearch(trimmed, 3, log);
  const ragText = ragResults.map((r, i) => `[Knowledge-${i + 1}] ${r.text}`).join("\n");

  // ── Build context text for LLM ──
  const mongoText = context.sections.map(s => JSON.stringify(s, null, 2)).join("\n");
  const contextText = [mongoText, ragText].filter(Boolean).join("\n\n---\n\n") || "No live context available.";

  log.step("context_built", { primary, sections: context.sections.length, ragChunks: ragResults.length });

  // ── Dynamic answer (always from live DB) ──
  const dynamic = buildDynamicAnswer(trimmed, context, appointmentExtras);
  let answer = dynamic.answer;
  let mode   = dynamic.mode;

  // ── If dynamic engine returned no useful data, try rule-based fallback ──
  // This ensures we always return topic-specific content, never the same generic response
  if (mode === "dynamic-no-data" || mode === "dynamic-general") {
    const fallback = buildFallbackAnswer(trimmed, context, appointmentExtras);
    if (fallback && fallback.answer && !fallback.answer.includes("I can help you with doctors")) {
      answer = fallback.answer;
      mode   = fallback.mode;
    }
  }

  // ── GPT-4o enhancement (polishes formatting, keeps all facts) ──
  if (
    process.env.OPENAI_API_KEY &&
    !isEmergency(trimmed) &&          // Emergency: use exact DB data only
    !appointmentExtras.appointmentResult  // Bookings: use exact DB data only
  ) {
    const enhanced = await tryOpenAI(trimmed, history, contextText, answer, log);
    if (enhanced && enhanced.length > 50) {
      answer = enhanced;
      mode = `${mode}+gpt4o`;
    }
  }

  // ── Dynamic follow-up questions ──
  const recentFollowUps = sessionState.recentFollowUps || [];
  const followUps = buildFollowUpQuestions(primary, intents, context.raw, trimmed, recentFollowUps);
  sessionState.recentFollowUps = [...recentFollowUps, ...followUps].slice(-20);
  sessionState.lastIntent = primary;

  // ── Append suggested questions to answer ──
  if (followUps.length && !answer.includes("Suggested Questions") && !answer.includes("Popular Questions")) {
    answer += `\n\n---\n\n**Suggested Questions**\n${followUps.map(q => `- ${q}`).join("\n")}`;
  }

  return {
    answer,
    sources: [...new Set([...dynamic.sources, ...ragResults.map(r => r.metadata?.category).filter(Boolean)])],
    followUpQuestions: followUps,
    relatedLinks: RELATED_LINKS,
    mode,
    requestId,
    sessionState,
    appointmentId: dynamic.appointmentId || appointmentExtras.appointmentResult?._id,
  };
}
