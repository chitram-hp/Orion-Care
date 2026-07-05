import { useState } from "react";
import { motion } from "framer-motion";
import { Copy, Check, ThumbsUp, ThumbsDown, RotateCcw, Bot } from "lucide-react";
import type { ChatMessage } from "../types";
import MarkdownContent from "./MarkdownContent";

interface Props {
  message: ChatMessage;
  index: number;
  onRegenerate?: (index: number) => void;
  onFeedback?: (index: number, rating: "up" | "down") => void;
}

export default function ChatBubble({ message, index, onRegenerate, onFeedback }: Props) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<"up" | "down" | null>(
    message.feedback?.rating || null
  );

  const copy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const time = message.createdAt
    ? new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : null;

  if (isUser) {
    return (
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex justify-end mb-3 group"
      >
        <div className="max-w-[78%]">
          <div className="px-4 py-2.5 rounded-2xl rounded-br-sm bg-gradient-to-br from-[#8B5CF6] to-[#7C3AED] text-white text-sm leading-relaxed shadow-sm">
            {message.content}
          </div>
          {time && (
            <p className="text-right text-2xs text-[#94A3B8] mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {time}
            </p>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-start gap-2.5 mb-4 group"
    >
      {/* AI Avatar */}
      <div className="w-7 h-7 rounded-xl ai-gradient flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
        <Bot className="w-3.5 h-3.5 text-white" />
      </div>

      <div className="flex-1 min-w-0">
        {/* Bubble */}
        <div className="bg-white dark:bg-[#1E2535] border border-[#E2E8F0] dark:border-[#252D3D] rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
          <div className="chat-markdown">
            <MarkdownContent content={message.content} />
          </div>

          {/* Source tags */}
          {message.sources && message.sources.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2.5 pt-2.5 border-t border-[#F1F5F9] dark:border-[#252D3D]">
              {[...new Set(message.sources)].slice(0, 5).map((s, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 text-2xs px-2 py-0.5 rounded-full bg-[#F5F3FF] dark:bg-[#252D3D] text-[#7C3AED] dark:text-[#A78BFA] border border-[#DDD6FE] dark:border-[#374151] font-medium"
                >
                  <span className="w-1 h-1 rounded-full bg-[#8B5CF6] flex-shrink-0" />
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Action bar */}
        <div className="flex items-center gap-1 mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          {time && (
            <span className="text-2xs text-[#CBD5E1] mr-1">{time}</span>
          )}

          <button
            onClick={copy}
            title="Copy"
            className="p-1 rounded-lg hover:bg-[#F1F5F9] dark:hover:bg-[#1E2535] text-[#94A3B8] hover:text-[#475569] dark:hover:text-[#F1F5F9] transition-colors"
          >
            {copied
              ? <Check className="w-3 h-3 text-[#22C55E]" />
              : <Copy className="w-3 h-3" />
            }
          </button>

          {onRegenerate && (
            <button
              onClick={() => onRegenerate(index - 1)}
              title="Regenerate"
              className="p-1 rounded-lg hover:bg-[#F1F5F9] dark:hover:bg-[#1E2535] text-[#94A3B8] hover:text-[#475569] dark:hover:text-[#F1F5F9] transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          )}

          {onFeedback && (
            <>
              <button
                onClick={() => { setFeedback("up"); onFeedback(index, "up"); }}
                title="Helpful"
                className={`p-1 rounded-lg hover:bg-[#DCFCE7] dark:hover:bg-[#1E2535] transition-colors ${
                  feedback === "up" ? "text-[#22C55E]" : "text-[#94A3B8] hover:text-[#22C55E]"
                }`}
              >
                <ThumbsUp className="w-3 h-3" />
              </button>
              <button
                onClick={() => { setFeedback("down"); onFeedback(index, "down"); }}
                title="Not helpful"
                className={`p-1 rounded-lg hover:bg-[#FEE2E2] dark:hover:bg-[#1E2535] transition-colors ${
                  feedback === "down" ? "text-[#EF4444]" : "text-[#94A3B8] hover:text-[#EF4444]"
                }`}
              >
                <ThumbsDown className="w-3 h-3" />
              </button>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}
