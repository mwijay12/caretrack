import Nav from "@/app/components/landing/Nav";
import ProgressScroll from "@/app/components/landing/ProgressScroll";
import HeroSection from "@/app/components/landing/HeroSection";
import Marquee from "@/app/components/landing/Marquee";
import FeaturesSection from "@/app/components/landing/FeaturesSection";
import ComingSoonSection from "@/app/components/landing/ComingSoonSection";
import ReviewsSection from "@/app/components/landing/ReviewsSection";
import CtaSection from "@/app/components/landing/CtaSection";
import FloatingChatbot from "@/app/components/landing/FloatingChatbot";

const marqueeItems = [
  "Neema Children's Home",
  "Tumaini Center",
  "Hope Children's Home",
  "Light Care Centre",
  "Grace Care Home",
  "Star Kids Centre",
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 overflow-x-hidden">
      <ProgressScroll />
      <Nav />
      <FloatingChatbot />

      <HeroSection />
      <Marquee items={marqueeItems} />
      <FeaturesSection />
      <ComingSoonSection />
      <ReviewsSection />
      <CtaSection />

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
    </div>
  );
}
