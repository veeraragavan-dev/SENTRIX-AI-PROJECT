"use client";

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
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/targets", label: "API Targets", icon: Crosshair },
  { href: "/scans", label: "Scans", icon: Radar },
  { href: "/findings", label: "Findings", icon: Bug },
  { href: "/reports", label: "Reports", icon: FileText },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/admin", label: "Admin Console", icon: ShieldCheck },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#080D12] text-[#F1F5F9] flex">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r border-[#243442] bg-[#101820]/90 shrink-0">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-[#243442]">
          <div className="w-8 h-8 rounded-lg bg-[#00F5A0]/15 border border-[#00F5A0]/40 flex items-center justify-center text-[#00F5A0]">
            <Shield className="w-4 h-4" />
          </div>
          <Link href="/" className="font-bold tracking-wider text-sm text-[#F1F5F9]">
            SENTRIX <span className="text-[#00F5A0]">AI</span>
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
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition",
                  active
                    ? "bg-[#00F5A0]/10 text-[#00F5A0] border border-[#00F5A0]/25"
                    : "text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#16212B]"
                )}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#243442] space-y-2">
          <Link
            href="/scans/new"
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#00F5A0] text-[#080D12] font-semibold text-sm hover:bg-[#00F5A0]/90 transition"
          >
            <Plus className="w-4 h-4" />
            New Scan
          </Link>
          <button
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[#243442] text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#16212B] text-sm transition"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-[#243442] bg-[#101820]/60 backdrop-blur px-6 flex items-center justify-between">
          <div className="flex items-center gap-3 md:hidden">
            <Shield className="w-5 h-5 text-[#00F5A0]" />
            <span className="font-bold text-sm">SENTRIX AI</span>
          </div>
          <div className="hidden md:block text-xs font-mono text-[#94A3B8]">
            AUTHORIZED SECURITY CONSOLE // NON-DESTRUCTIVE MODE
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/scans/new"
              className="px-3 py-1.5 rounded-md bg-[#00C2FF]/15 text-[#00C2FF] border border-[#00C2FF]/30 text-xs font-semibold hover:bg-[#00C2FF]/25 transition"
            >
              + Launch Scan
            </Link>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
