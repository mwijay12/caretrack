"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ShieldCheck, CloudOff, Activity, BarChart3, Users, Smartphone } from "lucide-react";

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
  },
  {
    number: "02",
    title: "Mtandao-chini (Offline)",
    description:
      "Rekordi data hata ambapo siyo mtandoni. APK itasave na kusync automatically baada ya kujiunga tena.",
    color: "#a855f7",
    icon: CloudOff,
  },
  {
    number: "03",
    title: "Real-time Alerts",
    description:
      "Pata taarifa za haraka kuhusu matibabu, updates, na matatizo ya afya kwa wakati uliotoka.",
    color: "#10b981",
    icon: Activity,
  },
  {
    number: "04",
    title: "Analytics & Reports",
    description:
      "Ona chama cha maeneo, charts za mafanikio, na undanifu wa PDF kila wiki na mwezi.",
    color: "#f59e0b",
    icon: BarChart3,
  },
  {
    number: "05",
    title: "Usimamizi wa Watoto na Afisa",
    description:
      "Hifadhi profiles za watoto, staff, na maelezo yote ya mahali pa karne kwenye dashboard moja.",
    color: "#f43f5e",
    icon: Users,
  },
  {
    number: "06",
    title: "Flutter APK ya Simu",
    description:
      "App ya Android inayopangiliwa vizuri kwa watu wenye simu zaidi - rahisi, haraka, na taimu.",
    color: "#6366f1",
    icon: Smartphone,
  },
];

export default function FeaturesSection() {
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".feature-card", {
        scrollTrigger: {
          trigger: "#features",
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
        y: 40,
        opacity: 0,
        duration: 0.7,
        stagger: 0.14,
        ease: "power3.out",
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <section id="features" className="py-24 bg-white relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-blue-50/50 blur-[140px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-indigo-50/50 blur-[140px]" />
      </div>

      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-6xl font-black text-slate-900 mb-8 tracking-tight leading-tight">
            Nguvu inayopatikana zaidi
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            CareTrack ina nguvu zaidi, rahisi kutumia, na inayofanya kazi kwa watu wote — hata huko ambako mtandao husika.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              className="feature-card group relative p-10 rounded-3xl border border-slate-100 bg-white hover:border-blue-100 hover:shadow-xl hover:-translate-y-2 transition-all duration-500"
              whileHover={{ y: -6 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mb-7 group-hover:scale-105 transition-transform duration-500">
                <feature.icon className="w-7 h-7" color={feature.color} />
              </div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 block">
                {feature.number}
              </span>
              <h3 className="text-lg md:text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
              <p className="text-slate-600 leading-relaxed mb-7">{feature.description}</p>
              <Link
                href="#features"
                className="inline-flex items-center gap-1 text-blue-600 text-xs font-bold hover:text-blue-500 transition-colors group-hover:translate-x-1"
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
