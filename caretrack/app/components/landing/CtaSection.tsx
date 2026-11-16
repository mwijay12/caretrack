"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import Sticker from "@/app/components/landing/Sticker";
import { stickers } from "@/app/components/landing/Sticker";

export default function CtaSection() {
  return (
    <section className="py-32 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700" />
      <div className="absolute top-0 left-1/4 w-80 h-80 rounded-full bg-blue-500/25 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/5 w-[120px] h-[120px] rounded-full bg-purple-600/35 blur-[120px] pointer-events-none" />

      {/* Stickers */}
      <Sticker className="sticker-corner" style={{ top: "10%", left: "8%", animation: "float 5s ease-in-out infinite" }}>
        {stickers.sparkle}
      </Sticker>
      <Sticker className="sticker-corner" style={{ bottom: "10%", right: "8%", animation: "float 6s ease-in-out infinite reverse" }}>
        {stickers.heart}
      </Sticker>

      <div className="max-w-4xl mx-auto px-6 relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-4xl md:text-6xl font-black text-white mb-8 tracking-tight leading-tight">
            Ongeza vituo vako leo
          </h2>
          <p className="text-blue-100 text-lg md:text-xl mb-12 max-w-2xl mx-auto leading-relaxed">
            Join vituo zaidi za mazao ambazo zinaotumia CareTrack kwa usimamizi bora
            wa watoto na afisa. Zungumza na timu yetu leo.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
            <Link href="/dashboard" className="px-10 py-5 bg-white text-blue-600 text-lg font-bold rounded-2xl hover:bg-blue-50 transition-all shadow-2xl shadow-black/25 transform hover:-translate-y-1 group flex items-center gap-3">
              Join Free
              <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
            </Link>
            <Link href="#features" className="px-10 py-5 bg-transparent border border-white text-white text-lg font-bold rounded-2xl hover:bg-white/15 transition-all backdrop-blur-sm transform hover:-translate-y-1">
              Tazama Demo
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
