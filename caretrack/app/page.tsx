"use client";

import { useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import Nav from "@/app/components/landing/Nav";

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
  // SSR guard — Element/window haitawezi kutumika wakati ya prerender
  if (typeof window === "undefined") {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  const router = useRouter();
  const pathname = usePathname();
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

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <Nav />

      <div data-barba="wrapper" className="barba-wrapper">
        <div data-barba="container" data-barba-namespace="landing">
          <HeroSection />
          <FeaturesSection />
          <ReviewsSection />
          <CtaSection />
        </div>
      </div>

      <footer className="border-t border-gray-100 bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-xs">
              CT
            </div>
            <span className="font-bold text-gray-900">CareTrack</span>
          </div>
          <p className="text-gray-500 text-sm">
            © 2026 CareTrack — Premium Healthcare Management. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-gray-500 text-sm">
            <a href="#" className="hover:text-gray-900 transition-colors">
              Privacy
            </a>
            <a href="#" className="hover:text-gray-900 transition-colors">
              Terms
            </a>
            <a href="#" className="hover:text-gray-900 transition-colors">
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
          background: rgba(255, 255, 255, 0.6);
          pointer-events: none;
          z-index: 30;
        }
      `}</style>
    </div>
  );
}