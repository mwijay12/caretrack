"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import barba from "@barba/core";
import Nav from "@/app/components/landing/Nav";
import Marquee from "@/app/components/landing/Marquee";

const HeroSection = dynamic(
  () => import("@/app/components/landing/HeroSection"),
  { ssr: false, loading: () => null }
);

const FeaturesSection = dynamic(
  () => import("@/app/components/landing/FeaturesSection"),
  { ssr: false, loading: () => null }
);

const ReviewsSection = dynamic(
  () => import("@/app/components/landing/ReviewsSection"),
  { ssr: false, loading: () => null }
);

const CtaSection = dynamic(
  () => import("@/app/components/landing/CtaSection"),
  { ssr: false, loading: () => null }
);

export default function LandingPage() {
  const barbaRef = useRef<boolean>(false);

  // ── GSAP + ScrollTrigger (client only) ──
  useEffect(() => {
    const { gsap } = require("gsap");
    const { ScrollTrigger } = require("gsap/ScrollTrigger");
    gsap.registerPlugin(ScrollTrigger);
  }, []);

  // ── Barba.js page transitions ──
  useEffect(() => {
    if (barbaRef.current) return;
    barbaRef.current = true;

    import("@barba/core").then(({ default: barba }) => {
      barba.init({
        timeout: 4000,
        preventRunning: true,
        sync: true,

        transitions: [
          {
            name: "fade-transition",
            leave(data: any) {
              const { gsap } = require("gsap");
              return gsap.to(data.current.container, {
                opacity: 0,
                duration: 0.4,
                ease: "power2.in",
              });
            },
            enter(data: any) {
              const { gsap } = require("gsap");
              return gsap.from(data.next.container, {
                opacity: 0,
                duration: 0.6,
                ease: "power2.out",
              });
            },
            once(data: any) {
              const { gsap } = require("gsap");
              gsap.from(data.next.container, {
                opacity: 0,
                duration: 0.8,
                ease: "power2.out",
              });
            },
          },
        ],
      });
    });
  }, []);

  const marqueeItems = [
    "Neema Children's Home",
    "Tumaini Center",
    "Hope Children's Home",
    "Light Care Centre",
    "Grace Care Home",
    "Star Kids Centre",
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Nav />

      <div data-barba="wrapper" className="barba-wrapper">
        <div data-barba="container" data-barba-namespace="landing">
          <HeroSection />
          <Marquee items={marqueeItems} />
          <FeaturesSection />
          <ReviewsSection />
          <CtaSection />
        </div>
      </div>

      <footer className="border-t border-slate-100 bg-slate-50 py-16">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black text-sm shadow-lg shadow-blue-500/40">
              CT
            </div>
            <span className="font-bold text-slate-900 text-lg">CareTrack</span>
          </div>
          <p className="text-slate-500 text-sm">
            © 2026 CareTrack — Premium Healthcare Management. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-slate-500 text-sm">
            <a href="#" className="hover:text-slate-900 transition-colors">
              Privacy
            </a>
            <a href="#" className="hover:text-slate-900 transition-colors">
              Terms
            </a>
            <a href="#" className="hover:text-slate-900 transition-colors">
              Contact
            </a>
          </div>
        </div>
      </footer>

      <style jsx>{`
        .barba-wrapper {
          min-height: calc(100vh - 80px);
        }
        [data-barba="container"] {
          position: relative;
          opacity: 1;
        }
        .hero-particle {
          position: fixed;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.55);
          pointer-events: none;
          z-index: 40;
        }
      `}</style>
    </div>
  );
}
