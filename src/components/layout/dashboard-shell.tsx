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
  { href: "/targets", label: "API Targets", icon: Crosshair },
  { href: "/scans", label: "Security Scans", icon: Radar },
  { href: "/findings", label: "Findings", icon: Bug },
  { href: "/reports", label: "Security Reports", icon: FileText },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/admin", label: "Admin Console", icon: ShieldCheck },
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
    <div className="min-h-screen bg-[#F5F0E6] text-[#2A1710] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-60 flex-col border-r border-[#D8CDB5] bg-[#EFE8DA]/90 backdrop-blur-xl shrink-0">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-[#D8CDB5]">
          <div className="w-8 h-8 rounded-xl bg-[#57120F] flex items-center justify-center text-[#F5F0E6]">
            <Shield className="w-4 h-4" />
          </div>
          <Link href="/" className="font-semibold tracking-tight text-sm text-[#2A1710]">
            SENTRIX <span className="text-[#57120F]">AI</span>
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
                    ? "bg-[#57120F] text-[#F5F0E6] shadow-sm"
                    : "text-[#2A1710]/70 hover:text-[#2A1710] hover:bg-[#D8CDB5]/50"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#D8CDB5] space-y-2">
          <Link
            href="/scans/new"
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#57120F] text-[#F5F0E6] font-medium text-sm hover:bg-[#642016] transition"
          >
            <Plus className="w-4 h-4" />
            New Scan
          </Link>
          <button
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-[#2A1710]/70 hover:text-[#57120F] hover:bg-[#D8CDB5]/50 text-sm transition"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-[#2A1710]/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-60 bg-[#F5F0E6] border-r border-[#D8CDB5] flex flex-col p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm text-[#2A1710]">SENTRIX AI</span>
              <button onClick={() => setMobileOpen(false)} className="text-[#2A1710]/70">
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
                      active ? "bg-[#57120F] text-[#F5F0E6]" : "text-[#2A1710]/70 hover:bg-[#D8CDB5]/50"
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
        <header className="h-16 border-b border-[#D8CDB5] bg-[#F5F0E6]/85 backdrop-blur-xl px-5 md:px-8 flex items-center justify-between sticky top-0 z-30">
          <button
            onClick={() => setMobileOpen(true)}
            className="md:hidden p-1.5 rounded-lg border border-[#D8CDB5] text-[#2A1710]"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="hidden md:block text-xs text-[#2A1710]/60 tracking-wide">
            Authorized API Security Platform
          </div>
          <Link
            href="/scans/new"
            className="px-4 py-1.5 rounded-full bg-[#57120F] text-[#F5F0E6] text-xs font-medium hover:bg-[#642016] transition"
          >
            Launch Scan
          </Link>
        </header>

        <main className="flex-1 p-5 md:p-8 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
