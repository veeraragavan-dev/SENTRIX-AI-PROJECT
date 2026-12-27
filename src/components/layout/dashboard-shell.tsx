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
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Command Center", icon: LayoutDashboard },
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
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  async function handleLogout() {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/findings?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  }

  return (
    <div className="min-h-screen bg-[#070B10] cyber-grid text-[#F1F5F9] flex">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden md:flex flex-col border-r border-[#1E2D3D] bg-[#0C121A]/95 backdrop-blur shrink-0 transition-all duration-200",
          collapsed ? "w-20" : "w-64"
        )}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#1E2D3D]">
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-[#00FFA3]/15 border border-[#00FFA3]/40 flex items-center justify-center text-[#00FFA3] shadow-[0_0_16px_-4px_rgba(0,255,163,0.45)] shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            {!collapsed && (
              <span className="font-bold tracking-wider text-sm text-[#F1F5F9] whitespace-nowrap">
                SENTRIX <span className="text-[#00FFA3]">AI</span>
              </span>
            )}
          </Link>
          <button
            onClick={() => setCollapsed(!collapsed)}
            aria-label="Toggle sidebar"
            className="p-1 rounded-md text-[#94A3B8] hover:text-[#00FFA3] hover:bg-[#121B26] transition"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition",
                  active
                    ? "bg-[#00FFA3]/12 text-[#00FFA3] border border-[#00FFA3]/30 shadow-[0_0_18px_-8px_rgba(0,255,163,0.5)]"
                    : "text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#121B26] border border-transparent"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#1E2D3D] space-y-2">
          <Link
            href="/scans/new"
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#00FFA3] text-[#070B10] font-semibold text-sm hover:bg-[#00FFA3]/90 shadow-[0_0_20px_-6px_rgba(0,255,163,0.55)] transition"
          >
            <Plus className="w-4 h-4 shrink-0" />
            {!collapsed && <span>New Scan</span>}
          </Link>
          <button
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[#1E2D3D] text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#121B26] text-sm transition"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 bg-[#0C121A] border-r border-[#1E2D3D] flex flex-col p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-bold tracking-wider text-sm">
                SENTRIX <span className="text-[#00FFA3]">AI</span>
              </span>
              <button onClick={() => setMobileOpen(false)} className="text-[#94A3B8]">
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
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium",
                      active
                        ? "bg-[#00FFA3]/12 text-[#00FFA3] border border-[#00FFA3]/30"
                        : "text-[#94A3B8] hover:text-[#F1F5F9]"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <button
              onClick={handleLogout}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[#1E2D3D] text-[#94A3B8] text-sm"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-[#1E2D3D] bg-[#0C121A]/80 backdrop-blur px-4 md:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-1.5 rounded-md border border-[#1E2D3D] text-[#94A3B8]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden lg:flex items-center gap-2 text-xs font-mono text-[#00FFA3]">
              <span className="w-2 h-2 rounded-full bg-[#00FFA3] animate-pulse" />
              COMMAND CENTER // NON-DESTRUCTIVE MODE
            </div>
          </div>

          <form onSubmit={handleSearch} className="hidden sm:flex items-center relative max-w-xs w-full">
            <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search findings..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[#070B10] border border-[#1E2D3D] text-xs focus:outline-none focus:border-[#00FFA3]"
            />
          </form>

          <Link
            href="/scans/new"
            className="px-3 py-1.5 rounded-lg bg-[#00D9FF]/15 text-[#00D9FF] border border-[#00D9FF]/30 text-xs font-semibold hover:bg-[#00D9FF]/25 transition whitespace-nowrap"
          >
            + Launch Scan
          </Link>
        </header>

        <main className="flex-1 p-5 md:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
