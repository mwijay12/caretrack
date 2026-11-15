"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export default function CtaSection() {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-indigo-700" />
      <div className="absolute top-0 left-1/3 w-72 h-72 rounded-full bg-blue-500/20 blur-[100px]" />
      <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full bg-purple-600/20 blur-[100px]" />

      <div className="max-w-4xl mx-auto px-6 relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-6 tracking-tight">
            Ongeza vituo vako leo
          </h2>
          <p className="text-blue-100 text-lg md:text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
            Join vituo zaidi za mazao ambazo zinaotumia CareTrack kwa usimamizi bora
            wa watoto na afisa. Zungumza na timu yetu leo.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/dashboard" className="px-10 py-5 bg-white text-blue-600 text-lg font-bold rounded-2xl hover:bg-blue-50 transition-all shadow-2xl shadow-black/20 transform hover:-translate-y-1 group">
              Join Free
              <svg className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
            </Link>
            <Link href="#features" className="px-10 py-5 bg-transparent border border-white text-white text-lg font-bold rounded-2xl hover:bg-white/10 transition-all backdrop-blur-sm transform hover:-translate-y-1">
              Tazama Demo
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
