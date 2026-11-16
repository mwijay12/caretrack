"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Sticker from "@/app/components/landing/Sticker";
import { stickers } from "@/app/components/landing/Sticker";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const comingSoon = [
  {
    title: "Parent Portal",
    desc: "Waliena wanaotumia CareTrack kuona matibabu, updates, na reports za watoto wao wakati wowote.",
    icon: stickers.chat,
    progress: 85,
  },
  {
    title: "Staff Scheduling",
    desc: "Mafanyakazi wanaweza kuona mipango yao, kuapply leave, na kusubiri maeneo kwenye app.",
    icon: stickers.clock,
    progress: 62,
  },
  {
    title: "Medicine Tracker",
    desc: "Ufuatiliaji wa dawa kwa kila mtoto, na mafunzo ya kusema dawa kwenye wakato wowote.",
    icon: stickers.heart,
    progress: 40,
  },
];

export default function ComingSoonSection() {
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".soon-card", {
        scrollTrigger: {
          trigger: "#coming-soon",
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
        y: 60,
        opacity: 0,
        duration: 0.8,
        stagger: 0.18,
        ease: "power3.out",
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <section id="coming-soon" className="py-32 bg-white relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-6%] w-[700px] h-[700px] rounded-full bg-blue-500/6 blur-[180px]" />
        <div className="absolute bottom-[-10%] right-[-6%] w-[700px] h-[700px] rounded-full bg-indigo-500/6 blur-[180px]" />
      </div>

      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-24">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 text-indigo-600 text-xs font-bold uppercase tracking-widest mb-6 animate-bounce">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
            Coming Soon
          </div>
          <h2 className="text-5xl md:text-7xl font-black text-slate-900 mb-8 tracking-tight leading-tight">
            Fitayo hapo baadayo
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Vipengele vipya vinapangwa na mafanikio — jiunge na waitlist kuwa mwanzo.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-10">
          {comingSoon.map((item, i) => (
            <motion.div
              key={i}
              className="soon-card relative p-10 rounded-[2rem] border border-slate-200 bg-white hover:border-indigo-200 hover:shadow-xl hover:-translate-y-3 transition-all duration-600"
              whileHover={{ y: -6 }}
            >
              <Sticker className="sticker-corner" style={{ top: "-8px", right: "-8px" }}>
                {item.icon}
              </Sticker>
              <div className="w-14 h-14 rounded-3xl bg-indigo-50 flex items-center justify-center mb-8">
                <Sticker className="w-7 h-7" style={{}} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">{item.title}</h3>
              <p className="text-slate-600 leading-relaxed mb-6">{item.desc}</p>

              <div className="space-y-2">
                <div className="flex justify-between text-xs text-slate-500 uppercase tracking-widest font-semibold mb-1">
                  <span>Utekelezaji</span>
                  <span>{item.progress}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-indigo-500 to-blue-500 h-2 rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-20 text-center">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-10 py-4 bg-gradient-to-br from-indigo-600 to-blue-600 text-white font-bold rounded-2xl transition-all shadow-xl shadow-indigo-600/30"
          >
            Jiunge na Waitlist
          </motion.button>
        </div>
      </div>
    </section>
  );
}
