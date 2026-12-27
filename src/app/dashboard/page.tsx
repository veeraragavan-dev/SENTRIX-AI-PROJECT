"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { CyberRadar } from "@/components/effects/cyber-radar";
import { StatusBadge } from "@/components/security/badges";
import { formatDateTime } from "@/lib/utils";
import {
  ShieldCheck,
  Box,
  Target,
  AlertTriangle,
  Zap,
  Loader2,
  Activity,
  CheckCircle2,
  BarChart3,
  Clock,
  Eye,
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
  scanProfile: string;
  riskScore: number | null;
  createdAt: string;
  completedAt: string | null;
  target: { name: string; baseUrl: string };
  _count: { findings: number };
}

const SEVERITY_COLORS: Record<string, string> = {
  CRITICAL: "#EF4444",
  HIGH: "#F97316",
  MEDIUM: "#EAB308",
  LOW: "#00FFA3",
  INFO: "#00D9FF",
};

const RADAR_CHECKS = [
  "Security Headers",
  "TLS Configuration",
  "CORS Posture",
  "HTTP Methods",
  "Rate Limit Indicators",
];

function SparkWave({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 120 24" className="w-full h-6 opacity-80" fill="none">
      <path
        d="M0 18 Q 15 10, 30 16 T 60 12 T 90 15 T 120 10"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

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
    {
      label: "Security Risk Score",
      value: summary ? `${summary.securityScore}/100` : "—",
      hint: "Computed from live findings",
      icon: ShieldCheck,
      color: "#00FFA3",
      border: "border-[#00FFA3]/30",
    },
    {
      label: "API Targets",
      value: summary ? String(summary.totalTargets) : "0",
      hint: "Authorized endpoints",
      icon: Box,
      color: "#00D9FF",
      border: "border-[#00D9FF]/30",
    },
    {
      label: "Completed Scans",
      value: summary ? `${summary.completedScans}/${summary.totalScans}` : "0",
      hint: "Non-destructive checks",
      icon: Target,
      color: "#00FFA3",
      border: "border-[#00FFA3]/30",
    },
    {
      label: "Critical Findings",
      value: summary ? String(summary.criticalFindings) : "0",
      hint: `${summary?.vulnerabilitiesDetected ?? 0} total vulnerabilities`,
      icon: AlertTriangle,
      color: "#EF4444",
      border: "border-[#EF4444]/35",
    },
  ];

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2.5">
              <Activity className="w-7 h-7 text-[#00FFA3]" />
              <span>Command Center</span>
            </h1>
            <p className="text-sm text-[#94A3B8] mt-1">
              Real-time posture of your authorized API targets, scans, and verified vulnerabilities.
            </p>
          </div>
          <Link
            href="/scans/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#00FFA3] text-[#050B10] font-semibold text-sm hover:bg-[#00FFA3]/90 shadow-[0_0_24px_-6px_rgba(0,255,163,0.65)] transition"
          >
            <Zap className="w-4 h-4" />
            New Security Scan
          </Link>
        </div>

        {/* 4 Statistics Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.label}
                className={`rounded-xl bg-[#0B151C]/90 border ${c.border} p-5 space-y-2 transition hover:-translate-y-0.5`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-[#94A3B8]">{c.label}</div>
                    <div className="text-3xl font-bold font-mono mt-1 text-[#F1F5F9]">
                      {loading ? <Loader2 className="w-5 h-5 animate-spin text-[#00FFA3]" /> : c.value}
                    </div>
                  </div>
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${c.color}18`, color: c.color }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <SparkWave color={c.color} />
                <div className="text-[11px] text-[#94A3B8]">{c.hint}</div>
              </div>
            );
          })}
        </div>

        {/* Scanner Radar + Security Distribution */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Scanner Radar */}
          <div className="rounded-xl bg-[#0B151C]/90 border border-[#00FFA3]/25 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <Target className="w-4 h-4 text-[#00FFA3]" />
                <span>
                  Scanner Radar <span className="text-[#00FFA3] font-mono">// Online</span>
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-[#00FFA3]/15 text-[#00FFA3] border border-[#00FFA3]/30">
                Live
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-6 items-center">
              <CyberRadar status="ONLINE" />
              <ul className="space-y-2.5 text-xs text-[#CBD5E1]">
                {RADAR_CHECKS.map((check) => (
                  <li key={check} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#00FFA3] shrink-0" />
                    <span>{check}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg bg-[#050B10]/80 border border-[#1E2D3D] px-3.5 py-2 text-[11px] text-[#94A3B8] flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-[#00FFA3] shrink-0" />
              <span>SSRF guardrails enabled · Bounded non-destructive checks</span>
            </div>
          </div>

          {/* Security Distribution */}
          <div className="rounded-xl bg-[#0B151C]/90 border border-[#00D9FF]/25 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-sm flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#00FFA3]" /> Security Distribution
              </h2>
              <span className="text-[11px] font-mono text-[#94A3B8] px-2.5 py-0.5 rounded border border-[#1E2D3D]">
                Live Data
              </span>
            </div>

            <div className="h-56 w-full">
              {severityData.some((d) => d.value > 0) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={severityData} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                    <YAxis stroke="#94A3B8" fontSize={11} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0B151C",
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

        {/* Recent Security Scans */}
        <div className="rounded-xl bg-[#0B151C]/90 border border-[#1E2D3D] overflow-x-auto">
          <div className="px-5 py-4 border-b border-[#1E2D3D] flex items-center justify-between">
            <h2 className="font-semibold text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#00FFA3]" /> Recent Security Scans
            </h2>
            <Link href="/scans" className="text-xs text-[#00D9FF] hover:underline">
              View All →
            </Link>
          </div>
          {recentScans.length === 0 ? (
            <div className="px-5 py-8 text-center text-xs text-[#94A3B8]">
              No scans executed yet. Add and verify a target in{" "}
              <Link href="/targets" className="text-[#00FFA3] underline">
                API Targets
              </Link>{" "}
              to begin.
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="bg-[#050B10]/60 text-xs uppercase text-[#94A3B8] border-b border-[#1E2D3D]">
                <tr>
                  <th className="px-5 py-3">Scan ID</th>
                  <th className="px-5 py-3">Target</th>
                  <th className="px-5 py-3">Profile</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Risk Score</th>
                  <th className="px-5 py-3">Completed At</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2D3D]">
                {recentScans.map((s) => (
                  <tr key={s.id} className="hover:bg-[#121B26]/40">
                    <td className="px-5 py-3 font-mono text-xs text-[#00FFA3]">
                      #{s.id.slice(0, 8)}
                    </td>
                    <td className="px-5 py-3">
                      <div className="font-medium text-[#F1F5F9]">{s.target.name}</div>
                      <div className="font-mono text-[11px] text-[#00D9FF]">{s.target.baseUrl}</div>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-[#94A3B8]">{s.scanProfile}</td>
                    <td className="px-5 py-3">
                      <StatusBadge status={s.status} />
                    </td>
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-[#EAB308]">
                      {s.riskScore !== null ? `${s.riskScore}/100` : "—"}
                    </td>
                    <td className="px-5 py-3 text-xs text-[#94A3B8]">
                      {formatDateTime(s.completedAt ?? s.createdAt)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/scans/${s.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#00D9FF]/15 text-[#00D9FF] text-xs hover:bg-[#00D9FF]/25"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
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
