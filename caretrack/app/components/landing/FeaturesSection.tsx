"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ShieldCheck, CloudOff, Activity, BarChart3, Users, Smartphone } from "lucide-react";
import Sticker from "@/app/components/landing/Sticker";
import { stickers } from "@/app/components/landing/Sticker";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const features = [
  {
    number: "01",
    title: "Usalama wa Kwanza",
    description:
      "Data yote inaelekezwa kutoka kwenye mtoa huduma na inahifadhiwa kwa usalama. End-to-end encryption kwa kila record.",
    color: "#3b82f6",
    icon: ShieldCheck,
    sticker: stickers.shield,
  },
  {
    number: "02",
    title: "Mtandao-chini (Offline)",
    description:
      "Rekordi data hata ambapo siyo mtandoni. APK itasave na kusync automatically baada ya kujiunga tena.",
    color: "#a855f7",
    icon: CloudOff,
    sticker: stickers.sparkle,
  },
  {
    number: "03",
    title: "Real-time Alerts",
    description:
      "Pata taarifa za haraka kuhusu matibabu, updates, na matatizo ya afya kwa wakati uliotoka.",
    color: "#10b981",
    icon: Activity,
    sticker: stickers.heart,
  },
  {
    number: "04",
    title: "Analytics & Reports",
    description:
      "Ona chama cha maeneo, charts za mafanikio, na undanifu wa PDF kila wiki na mwezi.",
    color: "#f59e0b",
    icon: BarChart3,
    sticker: stickers.graph,
  },
  {
    number: "05",
    title: "Usimamizi wa Watoto na Afisa",
    description:
      "Hifadhi profiles za watoto, staff, na maelezo yote ya mahali pa karne kwenye dashboard moja.",
    color: "#f43f5e",
    icon: Users,
    sticker: stickers.chat,
  },
  {
    number: "06",
    title: "Flutter APK ya Simu",
    description:
      "App ya Android inayopangiliwa vizuri kwa watu wenye simu zaidi - rahisi, haraka, na taimu.",
    color: "#6366f1",
    icon: Smartphone,
    sticker: stickers.clock,
  },
];

export default function FeaturesSection() {
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".feature-card", {
        scrollTrigger: {
          trigger: "#features",
          start: "top 78%",
          toggleActions: "play none none reverse",
        },
        y: 60,
        opacity: 0,
        duration: 0.8,
        stagger: 0.16,
        ease: "power3.out",
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <section id="features" className="py-32 bg-slate-50 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-6%] w-[700px] h-[700px] rounded-full bg-blue-500/8 blur-[180px]" />
        <div className="absolute bottom-[-10%] right-[-6%] w-[700px] h-[700px] rounded-full bg-indigo-500/8 blur-[180px]" />
      </div>

      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-24">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 text-blue-600 text-xs font-bold uppercase tracking-widest mb-6 animate-bounce">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            Premium Features
          </div>
          <h2 className="text-5xl md:text-7xl font-black text-slate-900 mb-8 tracking-tight leading-tight">
            Nguvu inayopatikana zaidi
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            CareTrack ina nguvu zaidi, rahisi kutumia, na inayofanya kazi kwa watu wote — hata huko ambako mtandao husika.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-10">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              className="feature-card group relative p-12 rounded-[2rem] border border-slate-200 bg-white hover:border-transparent hover:shadow-2xl hover:-translate-y-4 transition-all duration-700"
              whileHover={{ y: -10 }}
              whileTap={{ scale: 0.97 }}
            >
              <Sticker className="sticker-corner" style={{ top: "-10px", right: "-10px", animation: "float 4s ease-in-out infinite" }}>
                {feature.sticker}
              </Sticker>
              <div className="relative w-18 h-18 rounded-[1.5rem] bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mb-10 group-hover:scale-110 transition-transform duration-500 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <feature.icon className="w-9 h-9" color={feature.color} style={{ position: "relative", zIndex: 10 }} />
              </div>
              <span className="text-xs font-bold text-blue-500/70 uppercase tracking-widest mb-4 block">
                {feature.number}
              </span>
              <h3 className="text-xl md:text-2xl font-bold text-slate-900 mb-4">{feature.title}</h3>
              <p className="text-slate-600 leading-relaxed mb-10">{feature.description}</p>
              <Link
                href="#features"
                className="inline-flex items-center gap-1.5 text-blue-600 text-sm font-bold hover:text-blue-500 transition-colors group-hover:translate-x-1"
              >
                Tazama zaidi <span>→</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
