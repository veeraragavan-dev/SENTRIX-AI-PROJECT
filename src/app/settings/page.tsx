"use client";

import { useState, useEffect } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Settings, Shield, Cpu, User } from "lucide-react";

interface SessionInfo {
  name?: string;
  email?: string;
  role?: string;
}

export default function SettingsPage() {
  const [user, setUser] = useState<SessionInfo | null>(null);
  const [tab, setTab] = useState<"account" | "security" | "ai">("account");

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
  ];

  return (
    <DashboardShell>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2 text-[#2A1710]">
            <Settings className="w-6 h-6 text-[#57120F]" /> Settings
          </h1>
          <p className="text-sm text-[#766B60]">
            Manage your account, security preferences, and system configuration.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-[#D8CDB5] pb-3">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition ${
                  tab === t.id
                    ? "bg-[#57120F] text-[#F5F0E6]"
                    : "text-[#766B60] hover:text-[#2A1710] hover:bg-[#D8CDB5]/40"
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            );
          })}
        </div>

        {tab === "account" && (
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <h2 className="font-semibold text-sm text-[#2A1710]">Account Information</h2>
            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-[#FFFEFC] border border-[#D8CDB5]">
                <span className="text-[#766B60]">Full Name</span>
                <div className="font-semibold text-[#2A1710] mt-1">{user?.name || "Signed Out"}</div>
              </div>
              <div className="p-4 rounded-xl bg-[#FFFEFC] border border-[#D8CDB5]">
                <span className="text-[#766B60]">Email</span>
                <div className="font-mono text-[#2A1710] mt-1">{user?.email || "—"}</div>
              </div>
              <div className="p-4 rounded-xl bg-[#FFFEFC] border border-[#D8CDB5]">
                <span className="text-[#766B60]">Role</span>
                <div className="font-mono text-[#57120F] font-medium mt-1">{user?.role || "USER"}</div>
              </div>
              <div className="p-4 rounded-xl bg-[#FFFEFC] border border-[#D8CDB5]">
                <span className="text-[#766B60]">Version</span>
                <div className="font-mono text-[#2A1710] mt-1">SENTRIX AI v1.0.0</div>
              </div>
            </div>
          </div>
        )}

        {tab === "security" && (
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <h2 className="font-semibold text-sm text-[#2A1710]">Security & Session Controls</h2>
            <p className="text-xs text-[#766B60]">
              Sessions are stored server-side in PostgreSQL using hashed tokens and secure HTTP-only cookies. Target credentials are encrypted with AES-256-GCM.
            </p>
          </div>
        )}

        {tab === "ai" && (
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <h2 className="font-semibold text-sm text-[#2A1710]">AI Provider & Scanner Configuration</h2>
            <p className="text-xs text-[#766B60]">
              Configure <code className="text-[#57120F]">AI_PROVIDER</code>, <code className="text-[#57120F]">AI_API_KEY</code>, and <code className="text-[#57120F]">AI_MODEL</code> in your Vercel Environment Variables.
            </p>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
