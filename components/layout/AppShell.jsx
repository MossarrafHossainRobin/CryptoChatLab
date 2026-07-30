"use client";

import AuthGate from "@/components/auth/AuthGate";
import DesktopSidebar from "@/components/layout/DesktopSidebar";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import TopBar from "@/components/layout/TopBar";
import { usePresence } from "@/hooks/usePresence";

function ShellContent({ title, subtitle, children, flush }) {
  usePresence();
  return (
    <div className="app-page flex min-h-screen bg-green-50">
      <DesktopSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar title={title} subtitle={subtitle} />
        <main className={`min-h-0 flex-1 ${flush ? "overflow-hidden" : "panel-scroll p-4 pb-24 sm:p-6 lg:pb-6"}`}>{children}</main>
      </div>
      <MobileBottomNav />
    </div>
  );
}

export default function AppShell({ title, subtitle, children, flush = false, requireAuth = false }) {
  const content = <ShellContent title={title} subtitle={subtitle} flush={flush}>{children}</ShellContent>;
  return requireAuth ? <AuthGate>{content}</AuthGate> : content;
}
