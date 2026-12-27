"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { formatDateTime } from "@/lib/utils";
import { Shield, Crosshair, Radar, AlertCircle, Plus, Loader2, ArrowUpRight } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";

interface SummaryData {
  totalScans: number;
  completedScans: number;
  totalTargets: number;
  vulnerabilitiesDetected: number;
  criticalFindings: number;
  securityScore: number;
}

interface SeverityItem {
  name: string;
  value: number;
}

interface RecentScan {
  id: string;
  status: string;
  riskScore: number | null;
  createdAt: string;
  target: { name: string; baseUrl: string };
  _count: { findings: number };
}

const BAR_COLORS: Record<string, string> = {
  CRITICAL: "#8B2635",
  HIGH: "#A63446",
  MEDIUM: "#C84B5C",
  LOW: "#FFFFFF",
  INFO: "rgba(255,255,255,0.4)",
};

export default function DashboardPage() {
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [severityData, setSeverityData] = useState<SeverityItem[]>([]);
  const [recentScans, setRecentScans] = useState<RecentScan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/v1/dashboard/summary", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/v1/dashboard/severity-distribution", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/v1/scans", { cache: "no-store" }).then((r) => r.json()),
    ])
      .then(([sumJson, sevJson, scansJson]) => {
        if (sumJson?.success) setSummary(sumJson.data);
        if (sevJson?.success) setSeverityData(sevJson.data ?? []);
        if (scansJson?.success) setRecentScans((scansJson.data ?? []).slice(0, 6));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: "Security Score", value: summary ? `${summary.securityScore}/100` : "—", icon: Shield },
    { label: "API Targets", value: summary ? String(summary.totalTargets) : "0", icon: Crosshair },
    { label: "Completed Scans", value: summary ? `${summary.completedScans}/${summary.totalScans}` : "0", icon: Radar },
    { label: "Critical Findings", value: summary ? String(summary.criticalFindings) : "0", icon: AlertCircle },
  ];

  return (
    <DashboardShell>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-white">Overview</h1>
            <p className="text-sm text-white/55 mt-1">
              Your API security posture at a glance.
            </p>
          </div>
          <Link
            href="/scans/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black font-medium text-sm hover:bg-white/90 transition"
          >
            <Plus className="w-4 h-4" />
            New Scan
          </Link>
        </div>

        {/* 4 Clean Glass KPI Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.label} className="glass-panel rounded-2xl p-6 space-y-3">
                <div className="flex items-center justify-between text-white/55">
                  <span className="text-xs font-medium">{c.label}</span>
                  <Icon className="w-4 h-4 text-[#C84B5C]" />
                </div>
                <div className="text-3xl font-semibold tracking-tight text-white">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin text-white/50" /> : c.value}
                </div>
              </div>
            );
          })}
        </div>

        {/* Clean Severity Chart */}
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-medium text-white">Severity Distribution</h2>
          <div className="h-56 w-full">
            {severityData.some((d) => d.value > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={severityData}>
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.45)" fontSize={11} />
                  <YAxis stroke="rgba(255,255,255,0.45)" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0a0a0a",
                      border: "1px solid rgba(255,255,255,0.12)",
                      borderRadius: "12px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                    {severityData.map((entry) => (
                      <Cell key={entry.name} fill={BAR_COLORS[entry.name] ?? "#8B2635"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-white/45">
                Run a scan to view severity distribution.
              </div>
            )}
          </div>
        </div>

        {/* Recent Scans */}
        <div className="glass-panel rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
            <h2 className="text-sm font-medium text-white">Recent Scans</h2>
            <Link href="/scans" className="text-xs text-[#C84B5C] hover:underline">
              View All
            </Link>
          </div>
          {recentScans.length === 0 ? (
            <div className="px-6 py-10 text-center text-xs text-white/50">
              No scans yet. Add a target in{" "}
              <Link href="/targets" className="text-white underline">
                Targets
              </Link>{" "}
              to get started.
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-white/45 border-b border-white/10">
                <tr>
                  <th className="px-6 py-3 font-medium">Target</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Score</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {recentScans.map((s) => (
                  <tr key={s.id} className="hover:bg-white/[0.03]">
                    <td className="px-6 py-3.5 font-medium text-white">{s.target.name}</td>
                    <td className="px-6 py-3.5 text-xs text-white/70">{s.status}</td>
                    <td className="px-6 py-3.5 text-xs text-white/80">
                      {s.riskScore !== null ? `${s.riskScore}/100` : "—"}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-white/50">
                      {formatDateTime(s.createdAt)}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <Link
                        href={`/scans/${s.id}`}
                        className="inline-flex items-center gap-1 text-xs text-[#C84B5C] hover:text-white transition"
                      >
                        Open <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
