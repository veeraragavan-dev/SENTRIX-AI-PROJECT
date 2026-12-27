"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { CyberRadar } from "@/components/effects/cyber-radar";
import { formatDateTime } from "@/lib/utils";
import {
  Shield,
  Crosshair,
  Radar,
  AlertCircle,
  Plus,
  Loader2,
  ArrowUpRight,
  Terminal,
  Activity,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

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
  scanProfile: string;
  riskScore: number | null;
  createdAt: string;
  target: { name: string; baseUrl: string };
  _count: { findings: number };
}

const PALETTE_COLORS: Record<string, string> = {
  CRITICAL: "#4A0D0D",
  HIGH: "#641B16",
  MEDIUM: "#9E6B5E",
  LOW: "#D8C9AD",
  INFO: "#2B100D",
};

const TOOLTIP_STYLE = {
  backgroundColor: "#F3EDE0",
  border: "1px solid #D8C9AD",
  borderRadius: "12px",
  fontSize: "12px",
  color: "#2B100D",
};

export default function DashboardPage() {
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [severityData, setSeverityData] = useState<SeverityItem[]>([]);
  const [scans, setScans] = useState<RecentScan[]>([]);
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
        if (scansJson?.success) setScans(scansJson.data ?? []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const lineData = useMemo(() => {
    return [...scans]
      .reverse()
      .slice(-8)
      .map((s) => ({
        date: new Date(s.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        score: s.riskScore ?? 0,
        findings: s._count.findings,
      }));
  }, [scans]);

  const pieData = useMemo(() => severityData.filter((d) => d.value > 0), [severityData]);
  const recentScans = scans.slice(0, 6);

  const cards = [
    { label: "Security Risk Score", value: summary ? `${summary.securityScore}/100` : "—", icon: Shield },
    { label: "Total API Targets", value: summary ? String(summary.totalTargets) : "0", icon: Crosshair },
    { label: "Completed Scans", value: summary ? `${summary.completedScans}/${summary.totalScans}` : "0", icon: Radar },
    { label: "Critical Findings", value: summary ? String(summary.criticalFindings) : "0", icon: AlertCircle },
  ];

  return (
    <DashboardShell>
      <div className="space-y-7">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-[#2B100D] flex items-center gap-2.5">
              <Activity className="w-7 h-7 text-[#4A0D0D]" />
              Overview
            </h1>
            <p className="text-sm text-[#766B60] mt-1">
              Real-time API security posture, vulnerability analytics, and activity telemetry.
            </p>
          </div>
          <Link
            href="/scans/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#4A0D0D] text-[#F3EDE0] font-medium text-sm hover:bg-[#641B16] transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            New Scan
          </Link>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.label}
                className="rounded-2xl border border-[#D8C9AD] bg-gradient-to-br from-[#FFFEFC] to-[#F3EDE0] p-6 space-y-3 shadow-sm hover:border-[#641B16] transition"
              >
                <div className="flex items-center justify-between text-[#766B60]">
                  <span className="text-xs font-medium">{c.label}</span>
                  <div className="w-8 h-8 rounded-xl bg-[#4A0D0D]/10 flex items-center justify-center text-[#4A0D0D]">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-semibold tracking-tight text-[#2B100D]">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin text-[#4A0D0D]" /> : c.value}
                </div>
              </div>
            );
          })}
        </div>

        {/* Pie Chart + Line Chart */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[#D8C9AD] bg-[#FFFEFC] p-6 space-y-4">
            <h2 className="text-sm font-semibold text-[#2B100D]">Vulnerability Severity (Pie)</h2>
            <div className="h-56 w-full">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={PALETTE_COLORS[entry.name] ?? "#4A0D0D"} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-[#766B60]">
                  Run a scan to populate severity distribution.
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#D8C9AD] bg-[#FFFEFC] p-6 space-y-4">
            <h2 className="text-sm font-semibold text-[#2B100D]">Scan Risk Score Activity (Line)</h2>
            <div className="h-56 w-full">
              {lineData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={lineData}>
                    <XAxis dataKey="date" stroke="#2B100D" fontSize={11} />
                    <YAxis stroke="#2B100D" fontSize={11} domain={[0, 100]} />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Line type="monotone" dataKey="score" stroke="#4A0D0D" strokeWidth={2.5} dot={{ fill: "#641B16" }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-[#766B60]">
                  Complete scans to visualize risk score trends over time.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bar Chart + Animated Radar & Terminal Activity */}
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-2xl border border-[#D8C9AD] bg-[#FFFEFC] p-6 space-y-4">
            <h2 className="text-sm font-semibold text-[#2B100D]">API Security Findings (Bar)</h2>
            <div className="h-52 w-full">
              {severityData.some((d) => d.value > 0) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={severityData}>
                    <XAxis dataKey="name" stroke="#2B100D" fontSize={11} />
                    <YAxis stroke="#2B100D" fontSize={11} allowDecimals={false} />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                      {severityData.map((entry) => (
                        <Cell key={entry.name} fill={PALETTE_COLORS[entry.name] ?? "#4A0D0D"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-[#766B60]">
                  No findings recorded yet.
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#D8C9AD] bg-[#FFFEFC] p-6 flex flex-col justify-between space-y-4">
            <div className="text-xs font-mono uppercase tracking-wider text-[#4A0D0D] text-center">
              Scanner Radar // Ready
            </div>
            <CyberRadar status="READY" />
            <div className="rounded-xl bg-[#2B100D] text-[#F3EDE0] p-3 font-mono text-[11px] space-y-1">
              <div className="flex items-center gap-1.5 text-[#D8C9AD]">
                <Terminal className="w-3 h-3" /> activity.log
              </div>
              {recentScans.length > 0 ? (
                recentScans.slice(0, 2).map((s) => (
                  <div key={s.id} className="truncate">
                    &gt; {s.target.name}: {s.status} ({s.riskScore ?? "—"}/100)
                  </div>
                ))
              ) : (
                <div className="text-[#D8C9AD]/70">&gt; Awaiting authorized scan...</div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Scans Table */}
        <div className="rounded-2xl border border-[#D8C9AD] bg-[#FFFEFC] overflow-x-auto">
          <div className="px-6 py-4 border-b border-[#D8C9AD] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#2B100D]">Recent Security Scans</h2>
            <Link href="/scans" className="text-xs text-[#4A0D0D] hover:underline font-medium">
              View All
            </Link>
          </div>
          {recentScans.length === 0 ? (
            <div className="px-6 py-10 text-center text-xs text-[#766B60]">
              No scans yet. Add a target in{" "}
              <Link href="/targets" className="text-[#4A0D0D] underline font-medium">
                API Targets
              </Link>{" "}
              to get started.
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-[#766B60] border-b border-[#D8C9AD] bg-[#F3EDE0]/60">
                <tr>
                  <th className="px-6 py-3 font-medium">Target</th>
                  <th className="px-6 py-3 font-medium">Profile</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Score</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8C9AD]">
                {recentScans.map((s) => (
                  <tr key={s.id} className="hover:bg-[#F3EDE0]/50">
                    <td className="px-6 py-3.5 font-medium text-[#2B100D]">{s.target.name}</td>
                    <td className="px-6 py-3.5 font-mono text-xs text-[#766B60]">{s.scanProfile}</td>
                    <td className="px-6 py-3.5 text-xs text-[#641B16] font-medium">{s.status}</td>
                    <td className="px-6 py-3.5 font-mono text-xs text-[#2B100D]">
                      {s.riskScore !== null ? `${s.riskScore}/100` : "—"}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-[#766B60]">{formatDateTime(s.createdAt)}</td>
                    <td className="px-6 py-3.5 text-right">
                      <Link
                        href={`/scans/${s.id}`}
                        className="inline-flex items-center gap-1 text-xs text-[#4A0D0D] hover:underline font-medium"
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
