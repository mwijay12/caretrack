"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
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
    icon: ShieldCheck,
    title: "Usalama wa Kwanza",
    description:
      "Data yote inaelekezwa kutoka kwenye mtoa huduma na inahifadhiwa kwa usalama. End-to-end encryption kwa kila record.",
    color: "text-blue-500",
  },
  {
    icon: CloudOff,
    title: "Mtandao-chini (Offline)",
    description:
    "Rekordi data hata ambapo siyo mtandoni. APK itasave kwenye kifedha na kusync automatically baada ya kujiunga tena.",
    color: "text-purple-500",
  },
  {
    icon: Activity,
    title: "Real-time Alerts",
    description: "Pata taarifa za haraka kuhusu matibabu, updates, na matatizo ya afya kwa wakati uliotoka.",
    color: "text-emerald-500",
  },
  {
    icon: BarChart3,
    title: "Analytics & Reports",
    description: "Ona chama cha maeneo, charts za mafanikio, na undanifu wa PDF kila wiki na mwezi.",
    color: "text-amber-500",
  },
  {
    icon: Users,
    title: "Usimamizi wa Watoto na Afisa",
    description: "Hifadhi profiles za watoto, staff, na maelezo yote ya mahali pa karne kwenye dashboard moja.",
    color: "text-rose-500",
  },
  {
    icon: Smartphone,
    title: "Flutter APK ya Simu",
    description: "App ya Android inayopangiliwa vizuri kwa watu wenye simu zaidi - rahisi, haraka, na taimu.",
    color: "text-indigo-500",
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
      y: 40,
      opacity: 0,
      duration: 0.6,
      stagger: 0.15,
      ease: "power3.out",
    });
  }, []);

  return (
    <section id="features" className="py-24 bg-white/5 relative">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full bg-purple-500/20 blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4">Zinazositajiliwa</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            CareTrack ina nguvu zaidi, rahisi kutumia, na inayofanya kazi kwa watu wote —
            hata huko ambako mtandao husika.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              className="feature-card group relative p-8 rounded-2xl border border-gray-100 bg-white hover:border-blue-200 hover:shadow-xl hover:-translate-y-2 transition-all duration-300"
              whileHover={{ y: -5 }}
            >
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <feature.icon className="w-7 h-7" color={feature.color === "text-blue-500" ? "#3b82f6" : feature.color === "text-purple-500" ? "#a855f7" : feature.color === "text-emerald-500" ? "#10b981" : feature.color === "text-amber-500" ? "#f59e0b" : feature.color === "text-rose-500" ? "#f43f5e" : "#6366f1"} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              <Link
                href="#features"
                className="mt-6 inline-flex items-center gap-1 text-blue-600 text-sm font-medium hover:text-blue-500 transition-colors"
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