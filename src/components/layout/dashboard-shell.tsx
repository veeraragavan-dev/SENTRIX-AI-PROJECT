"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Shield,
  LayoutDashboard,
  Crosshair,
  Radar,
  Bug,
  FileText,
  Settings,
  ShieldCheck,
  LogOut,
  Plus,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/targets", label: "Targets", icon: Crosshair },
  { href: "/scans", label: "Scans", icon: Radar },
  { href: "/findings", label: "Findings", icon: Bug },
  { href: "/reports", label: "Reports", icon: FileText },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/admin", label: "Admin", icon: ShieldCheck },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-black cyber-grid text-white flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-60 flex-col border-r border-white/10 bg-white/[0.03] backdrop-blur-2xl shrink-0">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-white/10">
          <div className="w-8 h-8 rounded-xl bg-[#8B2635]/25 border border-[#8B2635]/50 flex items-center justify-center text-white">
            <Shield className="w-4 h-4" />
          </div>
          <Link href="/" className="font-semibold tracking-tight text-sm text-white">
            SENTRIX <span className="text-[#C84B5C]">AI</span>
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition",
                  active
                    ? "bg-[#8B2635] text-white shadow-sm"
                    : "text-white/60 hover:text-white hover:bg-white/[0.06]"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2">
          <Link
            href="/scans/new"
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white text-black font-medium text-sm hover:bg-white/90 transition"
          >
            <Plus className="w-4 h-4" />
            New Scan
          </Link>
          <button
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-white/60 hover:text-white hover:bg-white/[0.06] text-sm transition"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-black/80" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-60 bg-black border-r border-white/10 flex flex-col p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm">SENTRIX AI</span>
              <button onClick={() => setMobileOpen(false)} className="text-white/60">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium",
                      active ? "bg-[#8B2635] text-white" : "text-white/60 hover:text-white"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-white/10 bg-black/60 backdrop-blur-xl px-5 md:px-8 flex items-center justify-between sticky top-0 z-30">
          <button
            onClick={() => setMobileOpen(true)}
            className="md:hidden p-1.5 rounded-lg border border-white/10 text-white/70"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="hidden md:block text-xs text-white/50 tracking-wide">
            Authorized API Security Platform
          </div>
          <Link
            href="/scans/new"
            className="px-4 py-1.5 rounded-full bg-[#8B2635] text-white text-xs font-medium hover:bg-[#a02d3e] transition"
          >
            Launch Scan
          </Link>
        </header>

        <main className="flex-1 p-5 md:p-8 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
