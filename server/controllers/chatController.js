import ChatHistory from "../models/ChatHistory.js";
import { askHospitalAgent } from "../agent/hospitalAgent.js";
import { createAgentLogger, newRequestId } from "../agent/logger.js";
import HospitalInfo from "../models/HospitalInfo.js";
import { formatContactSection } from "../agent/formatHelpers.js";

function persistExchange(history, message, result) {
  history.messages.push({ role: "user", content: message });
  history.messages.push({
    role: "assistant",
    content: result.answer,
    sources: result.sources,
    followUpQuestions: result.followUpQuestions,
  });
  if (history.messages.length > 100) history.messages = history.messages.slice(-100);
  if (result.sessionState) history.sessionState = result.sessionState;
}

/**
 * Chat endpoint — always returns a useful JSON answer.
 */
export const chat = async (req, res) => {
  const requestId = newRequestId();
  const log = createAgentLogger(requestId);

  try {
    const { message } = req.body;
    if (!message || !String(message).trim()) {
      return res.status(400).json({
        answer: "## Input Required\n\nPlease enter a hospital-related question.",
        sources: [],
        followUpQuestions: ["What are the OPD timings?", "How do I book an appointment?"],
        requestId,
      });
    }

    let history;
    try {
      history = await ChatHistory.findOne({ user: req.user._id });
      if (!history) history = await ChatHistory.create({ user: req.user._id, messages: [], sessionState: {} });
    } catch (dbErr) {
      log.warn("chat_history_read_failed", dbErr.message);
      history = { messages: [], sessionState: {}, save: async () => {} };
    }

    const result = await askHospitalAgent(
      message,
      history.messages || [],
      req.user,
      history.sessionState || {}
    );

    try {
      persistExchange(history, message, result);
      await history.save();
    } catch (saveErr) {
      log.warn("chat_history_save_failed", saveErr.message);
    }

    log.info("chat_success", { mode: result.mode, requestId });
    return res.json({
      answer: result.answer,
      sources: result.sources,
      followUpQuestions: result.followUpQuestions,
      relatedLinks: result.relatedLinks,
      contactInfo: result.contactInfo,
      mode: result.mode,
      requestId,
      appointmentId: result.appointmentId,
    });
  } catch (err) {
    log.error("chat_unexpected", err.message, err.stack);
    const h = await HospitalInfo.findOne().lean().catch(() => null);
    const contact = h ? formatContactSection(h) : "Please call the hospital reception.";
    return res.json({
      answer: `## Temporary Issue\n\n**Summary:** I could not complete your request right now.\n\n${contact}`,
      sources: ["error-recovery"],
      followUpQuestions: ["What are the OPD timings?", "How do I contact the hospital?"],
      relatedLinks: [],
      mode: "error-recovery",
      requestId,
    });
  }
};

/** SSE streaming — streams the final answer in chunks for better UX */
export const chatStream = async (req, res) => {
  const requestId = newRequestId();
  const log = createAgentLogger(requestId);

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const { message } = req.body;
    if (!message?.trim()) {
      res.write(`data: ${JSON.stringify({ error: "Empty message" })}\n\n`);
      return res.end();
    }

    let history = await ChatHistory.findOne({ user: req.user._id });
    if (!history) history = await ChatHistory.create({ user: req.user._id, messages: [], sessionState: {} });

    const result = await askHospitalAgent(message, history.messages, req.user, history.sessionState || {});

    // Stream words for typing effect
    const words = result.answer.split(/(\s+)/);
    let buffer = "";
    for (const w of words) {
      buffer += w;
      res.write(`data: ${JSON.stringify({ chunk: w, done: false })}\n\n`);
      await new Promise((r) => setTimeout(r, 12));
    }

    persistExchange(history, message, result);
    await history.save();

    res.write(`data: ${JSON.stringify({
      done: true,
      sources: result.sources,
      followUpQuestions: result.followUpQuestions,
      mode: result.mode,
      requestId,
      appointmentId: result.appointmentId,
    })}\n\n`);
    res.end();
  } catch (err) {
    log.error("chat_stream_error", err.message);
    res.write(`data: ${JSON.stringify({ error: "Could not process your message. Please try again.", done: true })}\n\n`);
    res.end();
  }
};

export const getChatHistory = async (req, res) => {
  try {
    const history = await ChatHistory.findOne({ user: req.user._id });
    res.json({ messages: history?.messages || [] });
  } catch {
    res.json({ messages: [] });
  }
};

export const chatFeedback = async (req, res) => {
  const { messageIndex, rating, comment } = req.body;
  if (typeof messageIndex !== "number" || !["up", "down"].includes(rating)) {
    return res.status(400).json({ message: "Invalid feedback" });
  }
  try {
    const history = await ChatHistory.findOne({ user: req.user._id });
    if (!history?.messages?.[messageIndex]) {
      return res.status(404).json({ message: "Message not found" });
    }
    history.messages[messageIndex].feedback = { rating, comment, at: new Date() };
    await history.save();
    res.json({ success: true });
  } catch {
    res.status(500).json({ message: "Could not save feedback" });
  }
};
