"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import AnimatedSVG from "@/app/components/landing/AnimatedSVG";

gsap.registerPlugin(ScrollTrigger);

const reviews = [
  {
    name: "Mwajuma S.",
    role: "Msimamizi, Mtoto wa Neema Home",
    rating: 5,
    text: "CareTrack imetuboresha kutoka kwenye siku ya kwanza. Tunaweza kuona matibabu yote ya watoto kwenye screen moja, na hivi kuwa vipi.",
    avatar: "MS",
  },
  {
    name: "David K.",
    role: "Afisa wa Afya, Tumaini Center",
    rating: 5,
    text: "Nilikubali kuwa mtandao ukiwa chini si tatizo tena — APK inarekodi data na kusync baada ya kujiunga tena. Inawezekana!",
    avatar: "DK",
  },
  {
    name: "Grace M.",
    role: "Director, Hope Children's Home",
    rating: 5,
    text: "Zanazo za animated, landing page ya nyumbani, na design yenye class. Wafanyakazi wote wanafurahia kutumia CareTrack.",
    avatar: "GM",
  },
];

export default function ReviewsSection() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    gsap.from(".review-card", {
      scrollTrigger: {
        trigger: "#reviews",
        start: "top 80%",
        toggleActions: "play none none reverse",
      },
      y: 50,
      opacity: 0,
      duration: 0.6,
      stagger: 0.2,
      ease: "power3.out",
    });

    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % reviews.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section id="reviews" className="py-24 bg-gray-50 relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full bg-blue-500/20 blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full bg-purple-600/20 blur-3xl" />

      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold uppercase tracking-wider mb-6 animate-bounce">
            <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
            Customer Reviews
          </div>
          <h2 className="text-4xl md:text-6xl font-extrabold text-gray-900 mb-6 tracking-tight">
            Watu wanasema nini
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Tunaona matumizi bora kutoka kwenye vituo vya watoto vya nchi.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {reviews.map((review, i) => (
            <motion.div
              key={i}
              className={`review-card bg-white p-10 rounded-3xl border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-500 ${i === current ? "ring-3 ring-blue-500 scale-[1.02]" : ""}`}
              whileHover={{ y: -5 }}
            >
              <div className="flex items-center gap-4 mb-7">
                <div className="w-11 h-11 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-lg">
                  {review.avatar}
                </div>
                <div>
                  <div className="font-semibold text-gray-900">{review.name}</div>
                  <div className="text-xs text-gray-500">{review.role}</div>
                </div>
              </div>

              <div className="flex items-center gap-1 text-yellow-400 mb-7">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span key={star}>
                    <svg className={`w-5 h-5 ${star <= review.rating ? "fill-current" : "text-gray-200"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                  </span>
                ))}
              </div>

              <p className="text-gray-600 leading-relaxed italic">
                <AnimatedSVG width="20" height="20" color="#f59e0b" animateOnScroll={false}>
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
