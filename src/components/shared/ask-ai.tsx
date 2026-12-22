"use client";

import { useState, useRef, useEffect } from "react";
import { Send, X, Sparkles, User } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";

interface IMessage {
  role: "user" | "assistant";
  content: string;
}

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_URL = API_BASE_URL.endsWith("/api/v1")
  ? API_BASE_URL
  : `${API_BASE_URL}/api/v1`;

const SUGGESTIONS = ["Show popular products", "Help me choose", "Find something new"];

/* Animated SVG bot: floating head, blinking eyes, pulsing antenna */
function BotFace({ size = 40 }: { size?: number }) {
  return (
    <motion.svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
      animate={{ y: [0, -2, 0] }}
      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      aria-hidden
    >
      <path d="M24 6v6" stroke="#5EEAD4" strokeWidth="2.5" strokeLinecap="round" />
      <motion.circle
        cx="24"
        cy="5"
        r="3"
        fill="#5EEAD4"
        animate={{ opacity: [1, 0.3, 1], scale: [1, 1.4, 1] }}
        style={{ transformOrigin: "24px 5px" }}
        transition={{ duration: 1.8, repeat: Infinity }}
      />
      <rect x="7" y="12" width="34" height="27" rx="11" fill="#CCFBF1" />
      <rect x="12" y="18" width="24" height="15" rx="7.5" fill="#05161A" />
      <motion.g
        fill="#5EEAD4"
        animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
        style={{ transformOrigin: "24px 25px" }}
        transition={{ duration: 4, repeat: Infinity, times: [0, 0.9, 0.93, 0.96, 1] }}
      >
        <circle cx="19" cy="25" r="2.6" />
        <circle cx="29" cy="25" r="2.6" />
      </motion.g>
    </motion.svg>
  );
}

function TypingDots() {
  return (
    <div className="flex items-center gap-1" aria-label="Thinking">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-2 w-2 rounded-full bg-teal-300"
          animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}

export default function AskAI() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState<IMessage[]>([
    {
      role: "assistant",
      content:
        "Hi! 👋 Welcome to PixelMart. I'm your AI shopping assistant. Tell me what digital product you're looking for!",
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const handleSendMessage = async () => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || loading) return;

    const userMessage: IMessage = {
      role: "user",
      content: trimmedMessage,
    };

    setMessages((prev) => [...prev, userMessage]);
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/ai/ask`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          message: trimmedMessage,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Something went wrong. Please try again."
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: result.data.reply,
        },
      ]);
    } catch (error) {
      console.error("Ask AI Error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Sorry, I'm temporarily unavailable. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      {/* Floating Ask AI Button */}
      <motion.button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close Ask AI" : "Open Ask AI"}
        initial={{ opacity: 0, y: 30, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-4 right-4 z-[100] flex items-center gap-2 rounded-full border border-teal-300/30 bg-gradient-to-r from-[#0C7075] to-[#14B8A6] px-5 py-3 text-sm font-bold text-white shadow-[0_0_25px_rgba(20,184,166,0.4)] sm:bottom-6 sm:right-6"
      >
        {!isOpen && (
          <motion.span
            aria-hidden
            className="absolute inset-0 rounded-full border border-teal-300/60"
            animate={{ scale: [1, 1.5], opacity: [0.6, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
          />
        )}
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isOpen ? "x" : "spark"}
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="flex"
          >
            {isOpen ? <X size={20} /> : <Sparkles size={20} />}
          </motion.span>
        </AnimatePresence>
        <span>Ask AI</span>
      </motion.button>

      {/* AI Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.92 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            style={{ transformOrigin: "bottom right" }}
            className="fixed bottom-20 right-4 z-[100] flex h-[min(620px,calc(100dvh-110px))] w-[min(400px,calc(100vw-32px))] flex-col overflow-hidden rounded-3xl border border-teal-400/25 bg-[#05161A] shadow-[0_20px_60px_rgba(0,0,0,0.6)] sm:bottom-24 sm:right-6"
          >
            {/* Header */}
            <div className="relative flex items-center justify-between overflow-hidden border-b border-teal-400/15 px-4 py-4">
              <div aria-hidden className="absolute -left-10 -top-16 h-40 w-40 rounded-full bg-teal-500/25 blur-3xl" />
              <div className="relative flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-teal-300/20 bg-teal-400/10">
                  <BotFace />
                </div>
                <div>
                  <h3 className="font-bold text-white">Ask AI</h3>
                  <p className="flex items-center gap-1.5 text-xs text-[#9FD8DA]">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/70" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                    </span>
                    Your PixelMart shopping assistant
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="relative rounded-full p-2 text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-4 overflow-y-auto bg-[#031216] p-4">
              {messages.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 12, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className={`flex gap-2 ${
                    item.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {item.role === "assistant" && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-teal-300/20 bg-teal-400/10">
                      <BotFace size={22} />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      item.role === "user"
                        ? "rounded-br-sm bg-gradient-to-br from-[#0C7075] to-[#14B8A6] text-white shadow-lg shadow-teal-900/30"
                        : "rounded-bl-sm border border-teal-400/15 bg-[#072E33]/80 text-[#E2F4F5]"
                    }`}
                  >
                    {item.content}
                  </div>

                  {item.role === "user" && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#294D61]">
                      <User size={17} className="text-white" />
                    </div>
                  )}
                </motion.div>
              ))}

              {/* Quick prompts: only fill the input */}
              {messages.length === 1 && !loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="flex flex-wrap gap-2 pl-10"
                >
                  {SUGGESTIONS.map((text) => (
                    <button
                      key={text}
                      type="button"
                      onClick={() => setMessage(text)}
                      className="rounded-full border border-teal-400/30 bg-teal-400/5 px-3 py-1.5 text-xs text-teal-200 transition hover:border-teal-300 hover:bg-teal-400/15"
                    >
                      {text}
                    </button>
                  ))}
                </motion.div>
              )}

              {loading && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full border border-teal-300/20 bg-teal-400/10">
                    <BotFace size={22} />
                  </div>
                  <div className="rounded-2xl rounded-bl-sm border border-teal-400/15 bg-[#072E33]/80 px-4 py-3.5">
                    <TypingDots />
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void handleSendMessage();
              }}
              className="border-t border-teal-400/15 bg-[#05161A] p-3"
            >
              <div className="flex items-center gap-2 rounded-2xl border border-teal-400/25 bg-[#072E33]/70 p-2 transition focus-within:border-teal-300 focus-within:ring-4 focus-within:ring-teal-400/10">
                <input
                  type="text"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Ask about digital products..."
                  disabled={loading}
                  maxLength={1000}
                  className="min-w-0 flex-1 bg-transparent px-2 py-2 text-base text-white outline-none placeholder:text-[#8BAEB1] disabled:opacity-50 sm:text-sm"
                />

                <motion.button
                  type="submit"
                  disabled={!message.trim() || loading}
                  aria-label="Send message"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.9 }}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0C7075] to-[#14B8A6] text-white transition disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Send size={18} />
                </motion.button>
              </div>

              <p className="mt-2 text-center text-[10px] text-[#6DA5C0]">
                Powered by Gemini AI · PixelMart
              </p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}