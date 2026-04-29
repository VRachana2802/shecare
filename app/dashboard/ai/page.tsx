// app/dashboard/ai/page.tsx
"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Message = { role: "user" | "assistant"; content: string; ts: Date };

const QUICK_PROMPTS = [
  "What should I do if I feel unsafe?",
  "How do I add emergency contacts?",
  "Tips for safe solo travel?",
  "What is the fake call feature?",
  "How does the SOS button work?",
  "Period pain relief tips",
];

export default function AiChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hi! I'm your SheCare AI Safety Assistant 🌸 I'm here to help with safety advice, wellness guidance, and answers about your SheCare account. How can I help you today?", ts: new Date() },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function sendMessage(text?: string) {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput("");
    const userMsg: Message = { role: "user", content: msg, ts: new Date() };
    setMessages((m) => [...m, userMsg]);
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...messages, userMsg].map((m) => ({ role: m.role, content: m.content })) }),
      });
      const data = await res.json();
      setMessages((m) => [...m, { role: "assistant", content: data.reply || "I'm sorry, I couldn't process that. Please try again.", ts: new Date() }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: "Sorry, I'm having trouble connecting right now. Please try again in a moment.", ts: new Date() }]);
    } finally { setLoading(false); }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)] max-w-3xl">
      {/* Header */}
      <div className="glass-card p-4 mb-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xl">🤖</div>
        <div>
          <h1 className="font-syne font-bold text-white">SheCare AI Assistant</h1>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-green-400">Online · Always here for you</span>
          </div>
        </div>
        <div className="ml-auto flex gap-2 flex-wrap">
          <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300">Safety Advice</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-pink-500/10 border border-pink-500/20 text-pink-300">Health Tips</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 pb-4">
        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm flex-shrink-0 ${msg.role === "assistant" ? "bg-gradient-to-br from-purple-500 to-pink-500" : "bg-white/10"}`}>
                {msg.role === "assistant" ? "🤖" : "👤"}
              </div>
              <div className={`max-w-[78%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${msg.role === "assistant" ? "bg-white/5 border border-white/8 text-white" : "bg-gradient-to-br from-purple-600 to-pink-600 text-white"}`}>
                {msg.content.split("\n").map((line, j) => <p key={j} className={j > 0 ? "mt-1" : ""}>{line}</p>)}
                <p className={`text-[10px] mt-2 ${msg.role === "assistant" ? "text-white/20" : "text-white/40"}`}>
                  {msg.ts.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-sm">🤖</div>
            <div className="px-4 py-3 rounded-2xl bg-white/5 border border-white/8 flex items-center gap-1">
              {[0, 1, 2].map((i) => <span key={i} className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-3 scrollbar-none">
        {QUICK_PROMPTS.map((p) => (
          <button key={p} onClick={() => sendMessage(p)} className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs bg-white/5 border border-white/10 text-white/50 hover:text-white hover:border-purple-500/40 transition-all">
            {p}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="flex gap-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
          placeholder="Ask anything about safety, wellness, or SheCare…"
          disabled={loading}
          className="flex-1 px-4 py-3 rounded-xl bg-white/4 border border-white/10 text-white text-sm placeholder-white/20 outline-none focus:border-purple-500/50 transition-all disabled:opacity-50"
        />
        <button onClick={() => sendMessage()} disabled={!input.trim() || loading}
          className="w-12 h-12 rounded-xl gradient-btn flex items-center justify-center text-lg disabled:opacity-50">
          →
        </button>
      </div>
    </div>
  );
}
