import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Sparkles, Bot, RefreshCw, ThumbsUp, ThumbsDown, Copy, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { chatApi, getApiErrorMessage, isAuthError } from "../services/api";
import type { ChatMessage } from "../types";
import MarkdownContent from "../components/MarkdownContent";

const STARTERS = [
  { icon: "📅", text: "What are OPD timings?" },
  { icon: "👨‍⚕️", text: "Who is available tomorrow?" },
  { icon: "💊", text: "Is Paracetamol available?" },
  { icon: "🔬", text: "Book a CBC blood test" },
  { icon: "🩸", text: "Blood bank O+ stock?" },
  { icon: "📋", text: "Book appointment with cardiologist" },
];

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-4 py-3">
      <div className="typing-dot" />
      <div className="typing-dot" />
      <div className="typing-dot" />
    </div>
  );
}

function UserBubble({ message }: { message: ChatMessage }) {
  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex justify-end mb-3">
      <div className="max-w-[75%] px-4 py-2.5 rounded-2xl rounded-br-sm bg-gradient-to-br from-[#8B5CF6] to-[#7C3AED] text-white text-sm shadow-sm">
        {message.content}
      </div>
    </motion.div>
  );
}

function AssistantBubble({ message, index, onRegenerate, onFeedback }: {
  message: ChatMessage; index: number;
  onRegenerate?: (i: number) => void;
  onFeedback?: (i: number, r: "up" | "down") => void;
}) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-start gap-2.5 mb-4 group">
      <div className="w-7 h-7 rounded-xl ai-gradient flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
        <Bot className="w-3.5 h-3.5 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="bg-white dark:bg-[#1E2535] border border-[#E2E8F0] dark:border-[#252D3D] rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
          <div className="chat-markdown">
            <MarkdownContent content={message.content} />
          </div>
          {message.sources && message.sources.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2 pt-2 border-t border-[#F1F5F9] dark:border-[#252D3D]">
              {message.sources.slice(0, 4).map((s, i) => (
                <span key={i} className="text-2xs px-2 py-0.5 rounded-full bg-[#F1F5F9] dark:bg-[#252D3D] text-[#94A3B8] border border-[#E2E8F0] dark:border-[#374151]">
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>
        {/* Actions */}
        <div className="flex items-center gap-1 mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={copy} className="p-1 rounded-lg hover:bg-[#F1F5F9] dark:hover:bg-[#1E2535] text-[#94A3B8] hover:text-[#475569] transition-colors">
            <Copy className="w-3 h-3" />
          </button>
          {onRegenerate && (
            <button onClick={() => onRegenerate(index - 1)} className="p-1 rounded-lg hover:bg-[#F1F5F9] dark:hover:bg-[#1E2535] text-[#94A3B8] hover:text-[#475569] transition-colors">
              <RefreshCw className="w-3 h-3" />
            </button>
          )}
          {onFeedback && (
            <>
              <button onClick={() => onFeedback(index, "up")} className="p-1 rounded-lg hover:bg-[#DCFCE7] dark:hover:bg-[#1E2535] text-[#94A3B8] hover:text-[#22C55E] transition-colors">
                <ThumbsUp className="w-3 h-3" />
              </button>
              <button onClick={() => onFeedback(index, "down")} className="p-1 rounded-lg hover:bg-[#FEE2E2] dark:hover:bg-[#1E2535] text-[#94A3B8] hover:text-[#EF4444] transition-colors">
                <ThumbsDown className="w-3 h-3" />
              </button>
            </>
          )}
          {copied && <span className="text-2xs text-[#22C55E]">Copied!</span>}
        </div>
      </div>
    </motion.div>
  );
}

export default function Chat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [followUps, setFollowUps] = useState<string[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    chatApi.history()
      .then((res) => setMessages(res.messages || []))
      .catch((e) => { if (isAuthError(e)) navigate("/login?expired=1"); })
      .finally(() => setLoadingHistory(false));
  }, [navigate]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending, streamingText]);

  const appendAssistant = useCallback((content: string, meta: Partial<ChatMessage> = {}) => {
    setMessages((prev) => [...prev, { role: "assistant", content, sources: meta.sources, followUpQuestions: meta.followUpQuestions, createdAt: new Date().toISOString() }]);
  }, []);

  const sendMessage = async (text: string, regen = false) => {
    if (!text.trim() || sending) return;
    setInput("");
    setFollowUps([]);
    setStreamingText("");
    if (!regen) setMessages((prev) => [...prev, { role: "user", content: text, createdAt: new Date().toISOString() }]);
    setSending(true);
    try {
      let full = "";
      let meta: any = {};
      await chatApi.stream(text, (chunk, done, extra) => {
        if (chunk) { full += chunk; setStreamingText(full); }
        if (done && extra) { meta = extra; setFollowUps(extra.followUpQuestions || []); }
      });
      setStreamingText("");
      appendAssistant(full, meta);
    } catch {
      try {
        const res = await chatApi.send(text);
        setFollowUps(res.followUpQuestions || []);
        appendAssistant(res.answer, { sources: res.sources, followUpQuestions: res.followUpQuestions });
      } catch (e) {
        if (isAuthError(e)) { navigate("/login?expired=1"); return; }
        appendAssistant(getApiErrorMessage(e));
      }
    } finally {
      setSending(false);
      setStreamingText("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px-48px)] max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl ai-gradient flex items-center justify-center shadow-md">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9] flex items-center gap-1.5">
              MediAssist AI <span className="badge badge-secondary text-2xs">GPT-4o</span>
            </h1>
            <p className="text-xs text-[#94A3B8]">Your intelligent hospital assistant — live data, real bookings</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-[#22C55E]">
            <div className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-pulse" />
            <span>Online</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto card p-4 mb-4 space-y-1">
        {loadingHistory ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-[#8B5CF6] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              <p className="text-xs text-[#94A3B8]">Loading conversation...</p>
            </div>
          </div>
        ) : messages.length === 0 && !streamingText ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-full gap-6">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl ai-gradient flex items-center justify-center mx-auto mb-3 shadow-lg">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-1">How can I help you today?</h2>
              <p className="text-sm text-[#94A3B8]">Ask about appointments, doctors, lab tests, medicines, and more.</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 w-full max-w-lg">
              {STARTERS.map((s) => (
                <motion.button key={s.text} whileHover={{ y: -2 }} onClick={() => sendMessage(s.text)} className="card p-3 text-left hover:border-[#CBD5E1] dark:hover:border-[#252D3D] transition-colors">
                  <span className="text-lg mb-1.5 block">{s.icon}</span>
                  <span className="text-xs text-[#475569] dark:text-[#94A3B8] font-medium leading-tight">{s.text}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        ) : (
          <>
            {messages.map((m, i) =>
              m.role === "user"
                ? <UserBubble key={i} message={m} />
                : <AssistantBubble key={i} message={m} index={i} onFeedback={async (idx, r) => { try { await chatApi.feedback(idx, r); } catch {} }} />
            )}
            {streamingText && (
              <div className="flex items-start gap-2.5 mb-4">
                <div className="w-7 h-7 rounded-xl ai-gradient flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Bot className="w-3.5 h-3.5 text-white" />
                </div>
                <div className="flex-1 bg-white dark:bg-[#1E2535] border border-[#E2E8F0] dark:border-[#252D3D] rounded-2xl rounded-bl-sm px-4 py-3">
                  <div className="chat-markdown"><MarkdownContent content={streamingText} /></div>
                  <span className="inline-block w-1.5 h-4 bg-[#8B5CF6]/70 animate-pulse ml-0.5 align-middle rounded-full" />
                </div>
              </div>
            )}
            {sending && !streamingText && (
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-xl ai-gradient flex items-center justify-center flex-shrink-0">
                  <Bot className="w-3.5 h-3.5 text-white" />
                </div>
                <div className="bg-white dark:bg-[#1E2535] border border-[#E2E8F0] dark:border-[#252D3D] rounded-2xl rounded-bl-sm px-4 py-3">
                  <TypingIndicator />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </>
        )}
      </div>

      {/* Follow-up suggestions */}
      <AnimatePresence>
        {followUps.length > 0 && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mb-2">
            <div className="flex flex-wrap gap-1.5">
              {followUps.slice(0, 4).map((q) => (
                <button key={q} onClick={() => sendMessage(q)} className="text-xs px-3 py-1.5 rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] dark:bg-[#1E2535] dark:border-[#252D3D] text-[#7C3AED] dark:text-[#A78BFA] hover:bg-[#EDE9FE] dark:hover:bg-[#252D3D] transition-colors">
                  {q}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input */}
      <div className="card p-3 flex items-end gap-3">
        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => { setInput(e.target.value); e.target.style.height = "auto"; e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px"; }}
          onKeyDown={handleKeyDown}
          placeholder="Ask about doctors, appointments, medicines, lab tests..."
          disabled={sending}
          rows={1}
          className="flex-1 resize-none text-sm bg-transparent text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#94A3B8] outline-none py-1"
          style={{ maxHeight: "120px" }}
        />
        <motion.button
          onClick={() => sendMessage(input)}
          disabled={sending || !input.trim()}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#7C3AED] flex items-center justify-center text-white shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
        >
          {sending ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Send className="w-4 h-4" />}
        </motion.button>
      </div>
      <p className="text-center text-2xs text-[#CBD5E1] mt-2">Press Enter to send · Shift+Enter for new line · Powered by GPT-4o + RAG</p>
    </div>
  );
}
