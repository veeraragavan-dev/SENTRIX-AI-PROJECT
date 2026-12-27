"use client";

import { useState, useEffect } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Settings, Shield, Cpu, Bell, User } from "lucide-react";

interface SessionInfo {
  name?: string;
  email?: string;
  role?: string;
}

export default function SettingsPage() {
  const [user, setUser] = useState<SessionInfo | null>(null);
  const [tab, setTab] = useState<"account" | "security" | "ai" | "notifications">("account");
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    fetch("/api/v1/auth/session", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (json?.data?.user) setUser(json.data.user);
      })
      .catch(() => {});
  }, []);

  const tabs = [
    { id: "account" as const, label: "Profile & Account", icon: User },
    { id: "security" as const, label: "Security & Sessions", icon: Shield },
    { id: "ai" as const, label: "AI & Scanner Engine", icon: Cpu },
    { id: "notifications" as const, label: "Notifications", icon: Bell },
  ];

  return (
    <DashboardShell>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Settings className="w-6 h-6 text-[#00FFA3]" /> Settings
          </h1>
          <p className="text-sm text-[#94A3B8]">
            Manage your account, security preferences, AI engine, and system configuration.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-[#1E2D3D] pb-3">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition ${
                  tab === t.id
                    ? "bg-[#00FFA3]/15 text-[#00FFA3] border border-[#00FFA3]/30"
                    : "text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#121B26]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            );
          })}
        </div>

        {tab === "account" && (
          <div className="glass-panel rounded-xl p-6 space-y-4">
            <h2 className="font-semibold text-sm">Account Information</h2>
            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-lg bg-[#070B10] border border-[#1E2D3D]">
                <span className="text-[#94A3B8]">Full Name</span>
                <div className="font-semibold mt-1">{user?.name || "Signed Out"}</div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#070B10] border border-[#1E2D3D]">
                <span className="text-[#94A3B8]">Email</span>
                <div className="font-mono mt-1">{user?.email || "—"}</div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#070B10] border border-[#1E2D3D]">
                <span className="text-[#94A3B8]">Role</span>
                <div className="font-mono text-[#00FFA3] mt-1">{user?.role || "USER"}</div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#070B10] border border-[#1E2D3D]">
                <span className="text-[#94A3B8]">Application Version</span>
                <div className="font-mono mt-1">SENTRIX AI v1.0.0</div>
              </div>
            </div>
          </div>
        )}

        {tab === "security" && (
          <div className="glass-panel rounded-xl p-6 space-y-4">
            <h2 className="font-semibold text-sm">Security & Session Controls</h2>
            <p className="text-xs text-[#94A3B8]">
              Sessions are stored server-side in PostgreSQL using hashed tokens and secure HTTP-only cookies. Target credentials are encrypted with AES-256-GCM.
            </p>
            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-lg bg-[#070B10] border border-[#1E2D3D]">
                <span className="text-[#94A3B8]">SSRF Guardrails</span>
                <div className="text-[#00FFA3] font-mono mt-1">ENFORCED</div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#070B10] border border-[#1E2D3D]">
                <span className="text-[#94A3B8]">Password Hashing</span>
                <div className="text-[#00D9FF] font-mono mt-1">BCRYPT (12 ROUNDS)</div>
              </div>
            </div>
          </div>
        )}

        {tab === "ai" && (
          <div className="glass-panel rounded-xl p-6 space-y-4">
            <h2 className="font-semibold text-sm">AI Provider & Scanner Configuration</h2>
            <p className="text-xs text-[#94A3B8]">
              Configure <code className="text-[#00D9FF]">AI_PROVIDER</code>,{" "}
              <code className="text-[#00D9FF]">AI_API_KEY</code>, and{" "}
              <code className="text-[#00D9FF]">AI_MODEL</code> in your Vercel Environment Variables. When unset, SENTRIX AI safely uses its deterministic rule-based analyzer.
            </p>
          </div>
        )}

        {tab === "notifications" && (
          <div className="glass-panel rounded-xl p-6 space-y-4">
            <h2 className="font-semibold text-sm">Interface & Notification Preferences</h2>
            <label className="flex items-center justify-between text-xs cursor-pointer">
              <span className="text-[#94A3B8]">Reduced Motion / Lightweight Animations</span>
              <input
                type="checkbox"
                checked={reducedMotion}
                onChange={(e) => setReducedMotion(e.target.checked)}
                className="accent-[#00FFA3]"
              />
            </label>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
