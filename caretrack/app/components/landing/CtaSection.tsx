"use client";

import Link from "next/link";

export default function CtaSection() {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-indigo-700" />
      <div className="absolute top-0 left-1/3 w-72 h-72 rounded-full bg-blue-500/20 blur-[100px]" />
      <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full bg-purple-600/20 blur-[100px]" />

      <div className="max-w-4xl mx-auto px-6 relative z-10 text-center">
        <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 tracking-tight">
          Ongeza vituo vako leo
        </h2>
        <p className="text-blue-100 text-lg md:text-xl mb-10 max-w-2xl mx-auto">
          Join vituo zaidi za mazao ambazo zinaotumia CareTrack kwa usimamizi bora
          wa watoto na afisa. Zungumza na timu yetu leo.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/dashboard" className="px-10 py-5 bg-white text-blue-600 text-lg font-bold rounded-xl hover:bg-blue-50 transition-all shadow-2xl shadow-black/20">
            Join Free
          </Link>
          <Link href="#features" className="px-10 py-5 bg-transparent border border-white text-white text-lg font-bold rounded-xl hover:bg-white/10 transition-all backdrop-blur-sm">
            Tazama Demo
          </Link>
        </div>
      </div>
    </section>
  );
}