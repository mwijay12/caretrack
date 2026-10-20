"use client";

import { useState } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import MobileSidebar from "./MobileSidebar";
import MobileBottomNav from "./MobileBottomNav";
import OfflineQueueStatus from "@/components/offline/OfflineQueueStatus";
import PromoShowcaseBanner from "@/components/demo/PromoShowcaseBanner";

interface DashboardShellProps {
  children: React.ReactNode;
}

export default function DashboardShell({ children }: DashboardShellProps) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Mobile Sidebar Drawer */}
      <MobileSidebar
        open={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
      />

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar onMenuClick={() => setMobileSidebarOpen(true)} />
        <PromoShowcaseBanner />
        <main className="flex-1 p-4 md:p-6 pb-24 md:pb-6 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>

      {/* Modern Floating Pill Bottom Navigation for Mobile */}
      <MobileBottomNav />

      {/* Global Offline Queue Status Floating Panel */}
      <OfflineQueueStatus />
    </div>
  );
}
