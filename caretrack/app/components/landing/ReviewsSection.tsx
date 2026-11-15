"use client";

import { useEffect, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Star, Quote, User } from "lucide-react";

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
    <section id="reviews" className="py-24 bg-gray-50 relative">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold mb-4 uppercase tracking-wider">
            <Star className="w-3 h-3 fill-current" />
            Customer Reviews
          </div>
          <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4">Watu wanasema nini</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Tunaona matumizi bora kutoka kwenye vituo vya watoto vya nchi.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {reviews.map((review, i) => (
            <div
              key={i}
              className={`review-card bg-white p-8 rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 ${i === current ? "ring-2 ring-blue-500 scale-[1.02]" : ""}`}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
                  {review.avatar}
                </div>
                <div>
                  <div className="font-semibold text-gray-900">{review.name}</div>
                  <div className="text-xs text-gray-500">{review.role}</div>
                </div>
              </div>

              <div className="flex items-center gap-1 text-yellow-400 mb-6">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span key={star}>
                    <Star className={`w-4 h-4 ${star <= review.rating ? "fill-current" : "text-gray-200"}`} />
                  </span>
                ))}
              </div>

              <p className="text-gray-600 leading-relaxed italic">
                <Quote className="w-4 h-4 inline mr-2 text-yellow-400" />
                "{review.text}"
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}