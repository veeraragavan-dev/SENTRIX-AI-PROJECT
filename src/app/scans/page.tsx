"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { StatusBadge } from "@/components/security/badges";
import { formatDateTime } from "@/lib/utils";
import { Radar, Plus, Loader2, ExternalLink, RefreshCw, AlertCircle } from "lucide-react";

interface ScanItem {
  id: string;
  status: string;
  scanProfile: string;
  progress: number;
  riskScore: number | null;
  summary: string | null;
  errorMessage: string | null;
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
  target: {
    id: string;
    name: string;
    baseUrl: string;
  };
  _count: {
    findings: number;
  };
}

export default function ScansPage() {
  const [scans, setScans] = useState<ScanItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadScans = useCallback(async () => {
    setError("");
    try {
      const res = await fetch("/api/v1/scans", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error?.message || "Failed to load scans. Please sign in.");
        return;
      }
      setScans(json.data ?? []);
    } catch {
      setError("Network error while loading scans.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadScans();
  }, [loadScans]);

  useEffect(() => {
    const hasActive = scans.some((s) => s.status === "QUEUED" || s.status === "RUNNING");
    if (!hasActive) return;
    const timer = setInterval(() => {
      void loadScans();
    }, 3000);
    return () => clearInterval(timer);
  }, [scans, loadScans]);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Radar className="w-6 h-6 text-[#00F5A0]" /> Security Scans
            </h1>
            <p className="text-sm text-[#94A3B8]">
              View scan history, progress, risk scores, and execution logs.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setLoading(true);
                void loadScans();
              }}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[#243442] text-sm text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#16212B] transition"
            >
              <RefreshCw className="w-4 h-4" /> Refresh
            </button>
            <Link
              href="/scans/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#00F5A0] text-[#080D12] font-semibold text-sm hover:bg-[#00F5A0]/90 transition"
            >
              <Plus className="w-4 h-4" /> New Scan
            </Link>
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-xs text-[#EF4444] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="glass-panel rounded-xl p-10 text-center space-y-3">
            <Loader2 className="w-6 h-6 text-[#00F5A0] animate-spin mx-auto" />
            <p className="text-xs text-[#94A3B8]">Loading security scans...</p>
          </div>
        ) : scans.length === 0 ? (
          <div className="glass-panel rounded-xl p-10 text-center space-y-3">
            <Radar className="w-8 h-8 text-[#94A3B8]/50 mx-auto" />
            <h2 className="font-semibold text-sm">No Scans Executed Yet</h2>
            <p className="text-xs text-[#94A3B8]">
              Verify an API target and launch a safe, non-destructive scan to see live progress and results.
            </p>
            <Link
              href="/scans/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#00F5A0] text-[#080D12] font-semibold text-xs mt-2"
            >
              <Plus className="w-3.5 h-3.5" /> Launch First Scan
            </Link>
          </div>
        ) : (
          <div className="glass-panel rounded-xl overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#16212B]/60 text-xs uppercase text-[#94A3B8] border-b border-[#243442]">
                <tr>
                  <th className="px-5 py-3">Target</th>
                  <th className="px-5 py-3">Profile</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Progress</th>
                  <th className="px-5 py-3">Findings</th>
                  <th className="px-5 py-3">Risk Score</th>
                  <th className="px-5 py-3">Created</th>
                  <th className="px-5 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#243442]">
                {scans.map((scan) => (
                  <tr key={scan.id} className="hover:bg-[#16212B]/40">
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-[#F1F5F9]">{scan.target.name}</div>
                      <div className="font-mono text-[11px] text-[#00C2FF]">{scan.target.baseUrl}</div>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#94A3B8]">{scan.scanProfile}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={scan.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-1.5 rounded-full bg-[#243442] overflow-hidden">
                          <div
                            className="h-full bg-[#00F5A0] transition-all"
                            style={{ width: `${scan.progress}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs text-[#94A3B8]">{scan.progress}%</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs">{scan._count.findings}</td>
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold">
                      {scan.riskScore !== null ? (
                        <span
                          className={
                            scan.riskScore >= 80
                              ? "text-[#00F5A0]"
                              : scan.riskScore >= 50
                              ? "text-[#EAB308]"
                              : "text-[#EF4444]"
                          }
                        >
                          {scan.riskScore}/100
                        </span>
                      ) : (
                        <span className="text-[#94A3B8]">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#94A3B8]">
                      {formatDateTime(scan.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/scans/${scan.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#00C2FF]/15 text-[#00C2FF] text-xs hover:bg-[#00C2FF]/25 transition"
                      >
                        View <ExternalLink className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
