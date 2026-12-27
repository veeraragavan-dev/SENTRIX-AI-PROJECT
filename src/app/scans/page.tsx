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
  createdAt: string;
  target: { id: string; name: string; baseUrl: string };
  _count: { findings: number };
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

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold flex items-center gap-2 text-[#2A1710]">
              <Radar className="w-6 h-6 text-[#57120F]" /> Security Scans
            </h1>
            <p className="text-sm text-[#766B60]">View scan history, progress, risk scores, and execution logs.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setLoading(true);
                void loadScans();
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-[#D8CDB5] bg-[#FFFEFC] text-sm text-[#2A1710] hover:border-[#57120F] transition"
            >
              <RefreshCw className="w-4 h-4" /> Refresh
            </button>
            <Link
              href="/scans/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#57120F] text-[#F5F0E6] font-medium text-sm hover:bg-[#642016] transition"
            >
              <Plus className="w-4 h-4" /> New Scan
            </Link>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-[#57120F]/30 bg-[#57120F]/10 px-4 py-3 text-xs text-[#57120F] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          </div>
        )}

        {loading ? (
          <div className="glass-panel rounded-2xl p-10 text-center">
            <Loader2 className="w-6 h-6 text-[#57120F] animate-spin mx-auto" />
          </div>
        ) : scans.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center space-y-3">
            <Radar className="w-8 h-8 text-[#766B60]/50 mx-auto" />
            <h2 className="font-semibold text-sm text-[#2A1710]">No Scans Executed Yet</h2>
            <p className="text-xs text-[#766B60]">
              Verify an API target and launch a safe, non-destructive scan.
            </p>
          </div>
        ) : (
          <div className="glass-panel rounded-2xl overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#EFE8DA]/60 text-xs uppercase text-[#766B60] border-b border-[#D8CDB5]">
                <tr>
                  <th className="px-5 py-3">Target</th>
                  <th className="px-5 py-3">Profile</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Findings</th>
                  <th className="px-5 py-3">Risk Score</th>
                  <th className="px-5 py-3">Created</th>
                  <th className="px-5 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8CDB5]">
                {scans.map((scan) => (
                  <tr key={scan.id} className="hover:bg-[#EFE8DA]/40">
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-[#2A1710]">{scan.target.name}</div>
                      <div className="font-mono text-[11px] text-[#642016]">{scan.target.baseUrl}</div>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#766B60]">{scan.scanProfile}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={scan.status} /></td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#2A1710]">{scan._count.findings}</td>
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#57120F]">
                      {scan.riskScore !== null ? `${scan.riskScore}/100` : "—"}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#766B60]">{formatDateTime(scan.createdAt)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/scans/${scan.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#57120F]/10 text-[#57120F] text-xs font-medium hover:bg-[#57120F]/20"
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
