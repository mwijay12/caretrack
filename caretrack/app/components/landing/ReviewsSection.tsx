"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import AnimatedSVG from "@/app/components/landing/AnimatedSVG";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const reviews = [
  {
    name: "Mwajuma S.",
    role: "Msimamizi, Mtoto wa Neema Home",
    rating: 5,
    text: "CareTrack imetuboresha kutoka kwenye siku ya kwanza. Tunaweza kuona matibabu yote ya watoto kwenye screen moja.",
    avatar: "MS",
  },
  {
    name: "David K.",
    role: "Afisa wa Afya, Tumaini Center",
    rating: 5,
    text: "Mtandao ukiwa chini si tatizo tena — APK inarekodi data na kusync baada ya kujiunga tena.",
    avatar: "DK",
  },
  {
    name: "Grace M.",
    role: "Director, Hope Children's Home",
    rating: 5,
    text: "Design yenye class na animations zenye nguvu. Wafanyakazi wote wanafurahia kutumia CareTrack.",
    avatar: "GM",
  },
  {
    name: "Peter J.",
    role: "Caregiver, Neema Care Centre",
    rating: 4,
    text: "Records za watoto zinaangukia haraka na reports zinategemea kila wiki. Nimependa offline mode.",
    avatar: "PJ",
  },
];

export default function ReviewsSection() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".review-card", {
        scrollTrigger: {
          trigger: "#reviews",
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
        y: 40,
        opacity: 0,
        duration: 0.7,
        stagger: 0.16,
        ease: "power3.out",
      });
    });

    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % reviews.length);
    }, 5000);
    return () => {
      clearInterval(interval);
      ctx.revert();
    };
  }, []);

  return (
    <section id="reviews" className="py-24 bg-slate-50 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/5 w-[400px] h-[400px] rounded-full bg-blue-50/40 blur-[100px]" />
        <div className="absolute bottom-0 right-1/5 w-[400px] h-[400px] rounded-full bg-indigo-50/40 blur-[100px]" />
      </div>

      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-6xl font-black text-slate-900 mb-8 tracking-tight leading-tight">
            Watu wanasema nini
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Tunaona matumizi bora kutoka kwenye vituo vya watoto vya nchi.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {reviews.map((review, i) => (
            <motion.div
              key={i}
              className={`review-card bg-white p-10 rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-500 ${
                i === current ? "ring-2 ring-blue-500" : ""
              }`}
              whileHover={{ y: -4 }}
              layout
            >
              <div className="flex items-center gap-4 mb-7">
                <div className="w-10 h-10 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-lg shadow-sm shadow-blue-200">
                  {review.avatar}
                </div>
                <div>
                  <div className="font-bold text-slate-900">{review.name}</div>
                  <div className="text-xs text-slate-500">{review.role}</div>
                </div>
              </div>

              <div className="flex items-center gap-1 text-yellow-400 mb-7">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span key={star}>
                    <svg className={`w-5 h-5 ${star <= review.rating ? "fill-current" : "text-slate-200"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                  </span>
                ))}
              </div>

              <p className="text-slate-600 leading-relaxed italic">
                <AnimatedSVG width="18" height="18" color="#f59e0b" animateOnScroll={false}>
                  <path d="M14.767 9.531a1 1 0 011.399.042l1.51 4.751a1 1 0 01-1.293 1.293l-4.751 1.51a1 1 0 01-1.425-.433l-.434-1.51a1 1 0 01.221-1.195l.434-.434a1 1 0 011.195-.222l1.51.434a1 1 0 01.912.912zM7.048 17.372l-4.751-1.51a1 1 0 01-1.293-1.293l1.51-4.751a1 1 0 011.399-.042l.434 1.51a1 1 0 01-.222 1.195l-.434.434a1 1 0 01-1.195.222l-1.51-.434a1 1 0 01-.912-.912zM16.362 14.492a1 1 0 01-.707-.293l-.434-.434a1 1 0 01.221-1.195l.434-.434a1 1 0 011.195.222l1.51.434a1 1 0 01.912.912l.434 1.51a1 1 0 01-1.425.433l-1.51-1.51z" />
                </AnimatedSVG>
                "{review.text}"
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
