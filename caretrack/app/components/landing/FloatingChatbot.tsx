"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MessageCircle, Send, X, Bot, Smartphone, Mail } from "lucide-react";

export default function FloatingChatbot() {
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");

  const replies: Record<string, string[]> = {
    hello: ["Jambo! Ninavyoweza kukusaidia leo?", "Hello! How can I help you today?"],
    hi: ["Jambo! Ninavyoweza kukusaidia leo?", "Hello! How can I help you today?"],
    jambo: ["Jambo! Ungependa kuona dashboard au tazama features?", "Jambo! Want to see the dashboard or features?"],
    price: ["CareTrack ina malipo ya mwili moja kutoka TSh 49,000/= kwa mwezi. Ungependa quotes?", "CareTrack starts at TSh 49,000/month. Want a quote?"],
    demo: ["Tutaangalia demo kwenye WhatsApp. Nambari: +255 700 000 000", "WhatsApp demo: +255 700 000 000"],
    offline: ["CareTrack inakazi na mtandao chini na kusync baada ya kujiunga tena.", "CareTrack works offline and syncs when back online."],
    default: ["Samahani, sielewi. Tumia lugha rahisi au wasiliana na +255 700 000 000.", "Sorry, I didn't get that. Use simple words or contact +255 700 000 000."],
  };

  const getReply = (msg: string): string => {
    const key = Object.keys(replies).find((k) => msg.toLowerCase().includes(k));
    if (!key) return replies.default[Math.floor(Math.random() * replies.default.length)];
    const options = replies[key];
    return options[Math.floor(Math.random() * options.length)];
  };

  useEffect(() => {
    const timer = setTimeout(() => setTyping(true), 400);
    return () => clearTimeout(timer);
  }, [input]);

  return (
    <div className="fixed bottom-6 right-6 z-[100]">
      {/* Chat button */}
      <button
        onClick={() => setOpen(true)}
        className="w-14 h-14 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-2xl shadow-blue-600/40 hover:scale-105 transition-all transform animate-pulse-soft"
        aria-label="Open chat"
      >
        <MessageCircle className="w-7 h-7" />
      </button>

      {/* Chat panel */}
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className="absolute bottom-20 right-0 w-80 bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          <div className="bg-blue-600 px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-500 flex items-center justify-center text-white">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">CareTrack Assistant</div>
                <div className="text-xs text-blue-100">Online</div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="text-white/80 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
            {/* Welcome message */}
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-500 flex items-center justify-center text-white shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-white p-3 rounded-2xl rounded-tr-none text-sm text-slate-700 shadow-sm border border-slate-100 max-w-[220px]">
                Jambo! Ninavyoweza kukusaidia kuhusu CareTrack leo?
              </div>
            </div>

            {/* Typing indicator */}
            {typing && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-xl bg-blue-500 flex items-center justify-center text-white shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="flex items-center gap-1 bg-white p-3 rounded-2xl rounded-tr-none text-sm text-slate-500 shadow-sm border border-slate-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300 animate-pulse" />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300 animate-pulse" style={{ animationDelay: "0.2s" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300 animate-pulse" style={{ animationDelay: "0.4s" }} />
                </div>
              </div>
            )}

            {/* User messages */}
            {input && (
              <div className="flex justify-end gap-3">
                <div className="bg-blue-600 p-3 rounded-2xl rounded-tl-none text-white text-sm shadow-sm max-w-[220px]">
                  {input}
                </div>
              </div>
            )}
          </div>

          <div className="p-3 border-t border-slate-200 bg-white">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && setOpen(false)}
                placeholder="Andika swali hapa..."
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <button
                disabled={!input}
                onClick={() => setOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium disabled:opacity-50 hover:bg-blue-700 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-3 bg-slate-50 border-t border-slate-200">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Smartphone className="w-3 h-3" />
              <span>Au wasiliana: <a href="tel:+255700000000" className="text-blue-600 hover:underline">+255 700 000 000</a></span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
              <Mail className="w-3 h-3" />
              <span>au barua pepe: <a href="mailto:support@caretrack.local" className="text-blue-600 hover:underline">support@caretrack.local</a></span>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
