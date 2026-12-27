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
  CRITICAL: "#57120F",
  HIGH: "#642016",
  MEDIUM: "#9E6B5E",
  LOW: "#D8CDB5",
  INFO: "#2A1710",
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
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-[#2A1710]">Overview</h1>
            <p className="text-sm text-[#2A1710]/65 mt-1">
              Your API security posture at a glance.
            </p>
          </div>
          <Link
            href="/scans/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#57120F] text-[#F5F0E6] font-medium text-sm hover:bg-[#642016] transition"
          >
            <Plus className="w-4 h-4" />
            New Scan
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.label} className="glass-panel rounded-2xl p-6 space-y-3">
                <div className="flex items-center justify-between text-[#2A1710]/60">
                  <span className="text-xs font-medium">{c.label}</span>
                  <Icon className="w-4 h-4 text-[#57120F]" />
                </div>
                <div className="text-3xl font-semibold tracking-tight text-[#2A1710]">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin text-[#57120F]" /> : c.value}
                </div>
              </div>
            );
          })}
        </div>

        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-[#2A1710]">Severity Distribution</h2>
          <div className="h-56 w-full">
            {severityData.some((d) => d.value > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={severityData}>
                  <XAxis dataKey="name" stroke="#2A1710" fontSize={11} />
                  <YAxis stroke="#2A1710" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#F5F0E6",
                      border: "1px solid #D8CDB5",
                      borderRadius: "12px",
                      fontSize: "12px",
                      color: "#2A1710",
                    }}
                  />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                    {severityData.map((entry) => (
                      <Cell key={entry.name} fill={BAR_COLORS[entry.name] ?? "#57120F"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#2A1710]/55">
                Run a scan to view severity distribution.
              </div>
            )}
          </div>
        </div>

        <div className="glass-panel rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#D8CDB5] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#2A1710]">Recent Scans</h2>
            <Link href="/scans" className="text-xs text-[#57120F] hover:underline font-medium">
              View All
            </Link>
          </div>
          {recentScans.length === 0 ? (
            <div className="px-6 py-10 text-center text-xs text-[#2A1710]/60">
              No scans yet. Add a target in{" "}
              <Link href="/targets" className="text-[#57120F] underline font-medium">
                API Targets
              </Link>{" "}
              to get started.
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-[#2A1710]/55 border-b border-[#D8CDB5]">
                <tr>
                  <th className="px-6 py-3 font-medium">Target</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Score</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8CDB5]">
                {recentScans.map((s) => (
                  <tr key={s.id} className="hover:bg-[#D8CDB5]/30">
                    <td className="px-6 py-3.5 font-medium text-[#2A1710]">{s.target.name}</td>
                    <td className="px-6 py-3.5 text-xs text-[#642016] font-medium">{s.status}</td>
                    <td className="px-6 py-3.5 text-xs text-[#2A1710]">
                      {s.riskScore !== null ? `${s.riskScore}/100` : "—"}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-[#2A1710]/60">
                      {formatDateTime(s.createdAt)}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <Link
                        href={`/scans/${s.id}`}
                        className="inline-flex items-center gap-1 text-xs text-[#57120F] hover:underline font-medium"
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
