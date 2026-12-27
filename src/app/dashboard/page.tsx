"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { CyberRadar } from "@/components/effects/cyber-radar";
import { StatusBadge } from "@/components/security/badges";
import { formatDateTime } from "@/lib/utils";
import {
  Shield,
  Radar,
  Bug,
  Crosshair,
  AlertTriangle,
  Plus,
  Loader2,
  Activity,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";

interface SummaryData {
  totalScans: number;
  completedScans: number;
  totalTargets: number;
  vulnerabilitiesDetected: number;
  openFindings: number;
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

const SEVERITY_COLORS: Record<string, string> = {
  CRITICAL: "#EF4444",
  HIGH: "#F97316",
  MEDIUM: "#EAB308",
  LOW: "#22C55E",
  INFO: "#00D9FF",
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
        if (scansJson?.success) setRecentScans((scansJson.data ?? []).slice(0, 5));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const metrics = [
    {
      label: "Security Risk Score",
      value: summary ? `${summary.securityScore}/100` : "—",
      hint: "Computed from live findings",
      icon: Shield,
      color: "text-[#00FFA3]",
    },
    {
      label: "API Targets",
      value: summary ? String(summary.totalTargets) : "0",
      hint: "Authorized endpoints",
      icon: Crosshair,
      color: "text-[#00D9FF]",
    },
    {
      label: "Completed Scans",
      value: summary ? `${summary.completedScans}/${summary.totalScans}` : "0",
      hint: "Non-destructive checks",
      icon: Radar,
      color: "text-[#00FFA3]",
    },
    {
      label: "Critical Findings",
      value: summary ? String(summary.criticalFindings) : "0",
      hint: `${summary?.vulnerabilitiesDetected ?? 0} total vulnerabilities`,
      icon: AlertTriangle,
      color: "text-[#EF4444]",
    },
  ];

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Activity className="w-6 h-6 text-[#00FFA3]" /> Command Center
            </h1>
            <p className="text-sm text-[#94A3B8]">
              Real-time posture of your authorized API targets, scans, and verified vulnerabilities.
            </p>
          </div>
          <Link
            href="/scans/new"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#00FFA3] text-[#070B10] font-semibold text-sm hover:bg-[#00FFA3]/90 shadow-[0_0_24px_-6px_rgba(0,255,163,0.5)] transition"
          >
            <Plus className="w-4 h-4" />
            New Security Scan
          </Link>
        </div>

        {/* KPI Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {metrics.map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.label} className="glass-panel rounded-xl p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#94A3B8]">{m.label}</span>
                  <Icon className={`w-4 h-4 ${m.color}`} />
                </div>
                <div className="text-3xl font-bold font-mono tracking-tight">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin text-[#00FFA3]" /> : m.value}
                </div>
                <div className="text-xs text-[#94A3B8]">{m.hint}</div>
              </div>
            );
          })}
        </div>

        {/* Radar + Severity Chart */}
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="glass-panel rounded-xl p-6 flex flex-col items-center justify-center text-center space-y-4">
            <div className="text-xs font-mono tracking-widest text-[#00FFA3]">
              SCANNER RADAR // ONLINE
            </div>
            <CyberRadar status="ONLINE" />
            <div className="text-xs text-[#94A3B8]">
              SSRF guardrails enabled · Bounded non-destructive checks
            </div>
          </div>

          <div className="lg:col-span-2 glass-panel rounded-xl p-6 space-y-4">
            <h2 className="font-semibold text-sm flex items-center gap-2">
              <Bug className="w-4 h-4 text-[#00D9FF]" /> Severity Distribution
            </h2>
            <div className="h-52 w-full">
              {severityData.some((d) => d.value > 0) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={severityData}>
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                    <YAxis stroke="#94A3B8" fontSize={11} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0C121A",
                        border: "1px solid #1E2D3D",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                      {severityData.map((entry) => (
                        <Cell key={entry.name} fill={SEVERITY_COLORS[entry.name] ?? "#00D9FF"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-[#94A3B8]">
                  Run a security scan to populate live severity analytics.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Scans */}
        <div className="glass-panel rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#1E2D3D] flex items-center justify-between">
            <h2 className="font-semibold text-sm flex items-center gap-2">
              <Radar className="w-4 h-4 text-[#00FFA3]" /> Recent Security Scans
            </h2>
            <Link href="/scans" className="text-xs text-[#00D9FF] hover:underline">
              View All →
            </Link>
          </div>
          {recentScans.length === 0 ? (
            <div className="px-5 py-8 text-center text-xs text-[#94A3B8]">
              No scans executed yet. Add a target in{" "}
              <Link href="/targets" className="text-[#00FFA3] underline">
                API Targets
              </Link>{" "}
              to begin.
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="bg-[#121B26]/60 text-xs uppercase text-[#94A3B8]">
                <tr>
                  <th className="px-5 py-3">Target</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Score</th>
                  <th className="px-5 py-3">Findings</th>
                  <th className="px-5 py-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2D3D]">
                {recentScans.map((s) => (
                  <tr key={s.id} className="hover:bg-[#121B26]/40">
                    <td className="px-5 py-3">
                      <Link href={`/scans/${s.id}`} className="font-medium hover:text-[#00FFA3]">
                        {s.target.name}
                      </Link>
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={s.status} />
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-[#00FFA3]">
                      {s.riskScore !== null ? `${s.riskScore}/100` : "—"}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs">{s._count.findings}</td>
                    <td className="px-5 py-3 text-xs text-[#94A3B8]">{formatDateTime(s.createdAt)}</td>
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
