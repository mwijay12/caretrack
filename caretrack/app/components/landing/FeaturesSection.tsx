"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import AnimatedSVG from "@/app/components/landing/AnimatedSVG";
import {
  ShieldCheck,
  Activity,
  Users,
  BarChart3,
  Smartphone,
  CloudOff,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const features = [
  {
    title: "Usalama wa Kwanza",
    description:
      "Data yote inaelekezwa kutoka kwenye mtoa huduma na inahifadhiwa kwa usalama. End-to-end encryption kwa kila record.",
    color: "text-blue-500",
    icon: ShieldCheck,
  },
  {
    title: "Mtandao-chini (Offline)",
    description:
      "Rekordi data hata ambapo siyo mtandoni. APK itasave kwenye kifedha na kusync automatically baada ya kujiunga tena.",
    color: "text-purple-500",
    icon: CloudOff,
  },
  {
    title: "Real-time Alerts",
    description: "Pata taarifa za haraka kuhusu matibabu, updates, na matatizo ya afya kwa wakati uliotoka.",
    color: "text-emerald-500",
    icon: Activity,
  },
  {
    title: "Analytics & Reports",
    description: "Ona chama cha maeneo, charts za mafanikio, na undanifu wa PDF kila wiki na mwezi.",
    color: "text-amber-500",
    icon: BarChart3,
  },
  {
    title: "Usimamizi wa Watoto na Afisa",
    description: "Hifadhi profiles za watoto, staff, na maelezo yote ya mahali pa karne kwenye dashboard moja.",
    color: "text-rose-500",
    icon: Users,
  },
  {
    title: "Flutter APK ya Simu",
    description: "App ya Android inayopangiliwa vizuri kwa watu wenye simu zaidi - rahisi, haraka, na taimu.",
    color: "text-indigo-500",
    icon: Smartphone,
  },
];

export default function FeaturesSection() {
  useEffect(() => {
    gsap.from(".feature-card", {
      scrollTrigger: {
        trigger: "#features",
        start: "top 80%",
        toggleActions: "play none none reverse",
      },
      y: 50,
      opacity: 0,
      duration: 0.6,
      stagger: 0.15,
      ease: "power3.out",
    });
  }, []);

  return (
    <section id="features" className="py-24 bg-white/5 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-blue-500/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-purple-600/10 blur-[120px]" />
      </div>

      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 text-blue-600 text-xs font-semibold uppercase tracking-wider mb-6 animate-bounce">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            Premium Features
          </div>
          <h2 className="text-4xl md:text-6xl font-extrabold text-gray-900 mb-6 tracking-tight">
            Zinazoitajiliwa zaidi
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
            CareTrack ina nguvu zaidi, rahisi kutumia, na inayofanya kazi kwa watu wote —
            hata huko ambako mtandao husika.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              className="feature-card group relative p-10 rounded-3xl border border-gray-100 bg-white hover:border-blue-200 hover:shadow-2xl hover:-translate-y-3 transition-all duration-500"
              whileHover={{ y: -8 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center mb-7 group-hover:scale-110 transition-transform duration-500">
                <feature.icon className="w-8 h-8" color={feature.color === "text-blue-500" ? "#3b82f6" : feature.color === "text-purple-500" ? "#a855f7" : feature.color === "text-emerald-500" ? "#10b981" : feature.color === "text-amber-500" ? "#f59e0b" : feature.color === "text-rose-500" ? "#f43f5e" : "#6366f1"} />
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-4">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed mb-8">{feature.description}</p>
              <Link
                href="#features"
                className="inline-flex items-center gap-1 text-blue-600 text-sm font-medium hover:text-blue-500 transition-colors group-hover:translate-x-1"
              >
                Tazama zaidi <span className="text-xs">→</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
