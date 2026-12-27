"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { formatDateTime } from "@/lib/utils";
import { FileText, Download, Loader2, AlertCircle, CheckCircle2, RefreshCw } from "lucide-react";

interface ReportItem {
  id: string;
  format: string;
  fileName: string;
  createdAt: string;
  scan: { id: string; target: { name: string; baseUrl: string } };
}

interface CompletedScanItem {
  id: string;
  status: string;
  scanProfile: string;
  riskScore: number | null;
  target: { name: string };
  _count: { findings: number };
}

export default function ReportsPage() {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [completedScans, setCompletedScans] = useState<CompletedScanItem[]>([]);
  const [selectedScanId, setSelectedScanId] = useState("");
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    setError("");
    try {
      const [reportsRes, scansRes] = await Promise.all([
        fetch("/api/v1/reports", { cache: "no-store" }),
        fetch("/api/v1/scans", { cache: "no-store" }),
      ]);
      const reportsJson = await reportsRes.json();
      const scansJson = await scansRes.json();

      if (!reportsRes.ok || !reportsJson.success) {
        setError(reportsJson.error?.message || "Failed to load reports. Please sign in.");
        return;
      }

      setReports(reportsJson.data ?? []);
      if (scansRes.ok && scansJson.success) {
        const done = ((scansJson.data ?? []) as CompletedScanItem[]).filter((s) => s.status === "COMPLETED");
        setCompletedScans(done);
        if (done.length > 0 && !selectedScanId) setSelectedScanId(done[0].id);
      }
    } catch {
      setError("Network error while loading reports.");
    } finally {
      setLoading(false);
    }
  }, [selectedScanId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleGenerate(format: "PDF" | "JSON" | "CSV") {
    if (!selectedScanId) return;
    setError("");
    setSuccess("");
    setGenerating(format);
    try {
      const res = await fetch("/api/v1/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scanId: selectedScanId, format }),
      });
      const json = await res.json();
      if (!res.ok || !json.success || !json.data?.id) {
        setError(json.error?.message || `Failed to generate ${format} report.`);
        return;
      }
      setSuccess(`${format} report generated successfully.`);
      window.open(`/api/v1/reports/${json.data.id}/download`, "_blank");
      await loadData();
    } catch {
      setError(`Network error while generating ${format} report.`);
    } finally {
      setGenerating(null);
    }
  }

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold flex items-center gap-2 text-[#2A1710]">
              <FileText className="w-6 h-6 text-[#57120F]" /> Security Reports
            </h1>
            <p className="text-sm text-[#766B60]">
              Generate and download audit-ready PDF, JSON, and CSV assessment reports.
            </p>
          </div>
          <button
            onClick={() => {
              setLoading(true);
              void loadData();
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-[#D8CDB5] bg-[#FFFEFC] text-sm text-[#2A1710] hover:border-[#57120F] transition"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-[#57120F]/30 bg-[#57120F]/10 px-4 py-3 text-xs text-[#57120F] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl border border-[#D8CDB5] bg-[#FFFEFC] px-4 py-3 text-xs text-[#2A1710] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#57120F] shrink-0" /> {success}
          </div>
        )}

        {loading ? (
          <div className="glass-panel rounded-2xl p-10 text-center">
            <Loader2 className="w-6 h-6 text-[#57120F] animate-spin mx-auto" />
          </div>
        ) : completedScans.length === 0 && reports.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center space-y-3">
            <FileText className="w-8 h-8 text-[#766B60]/50 mx-auto" />
            <p className="text-sm font-semibold text-[#2A1710]">No Reports Generated</p>
            <p className="text-xs text-[#766B60]">
              Complete a security scan first to export PDF, JSON, or CSV reports.
            </p>
            <Link
              href="/scans/new"
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#57120F] text-[#F5F0E6] font-medium text-xs"
            >
              Launch New Scan
            </Link>
          </div>
        ) : (
          <>
            {completedScans.length > 0 && (
              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <h2 className="font-semibold text-sm text-[#2A1710]">Generate New Report</h2>
                <div className="flex flex-wrap items-end gap-4">
                  <div className="flex-1 min-w-[260px] space-y-1.5">
                    <label className="text-xs text-[#766B60]">Select Completed Scan</label>
                    <select
                      value={selectedScanId}
                      onChange={(e) => setSelectedScanId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFC] border border-[#D8CDB5] text-sm text-[#2A1710] focus:outline-none focus:border-[#57120F]"
                    >
                      {completedScans.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.target.name} — {s.scanProfile} (Score: {s.riskScore ?? "N/A"}/100, {s._count.findings} findings)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {(["PDF", "JSON", "CSV"] as const).map((fmt) => (
                      <button
                        key={fmt}
                        disabled={generating !== null || !selectedScanId}
                        onClick={() => handleGenerate(fmt)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#57120F] text-[#F5F0E6] text-xs font-medium hover:bg-[#642016] disabled:opacity-50 transition"
                      >
                        {generating === fmt ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                        Download {fmt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="glass-panel rounded-2xl overflow-x-auto">
              <div className="px-5 py-4 border-b border-[#D8CDB5] font-semibold text-sm text-[#2A1710]">
                Report History ({reports.length})
              </div>
              {reports.length === 0 ? (
                <div className="px-5 py-8 text-center text-xs text-[#766B60]">
                  No reports generated yet.
                </div>
              ) : (
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#EFE8DA]/60 text-xs uppercase text-[#766B60] border-b border-[#D8CDB5]">
                    <tr>
                      <th className="px-5 py-3">Report Name</th>
                      <th className="px-5 py-3">Target Name</th>
                      <th className="px-5 py-3">Scan ID</th>
                      <th className="px-5 py-3">Format</th>
                      <th className="px-5 py-3">Generated Date</th>
                      <th className="px-5 py-3 text-right">Download</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D8CDB5]">
                    {reports.map((r) => (
                      <tr key={r.id} className="hover:bg-[#EFE8DA]/40">
                        <td className="px-5 py-3.5 font-mono text-xs text-[#2A1710]">{r.fileName}</td>
                        <td className="px-5 py-3.5 text-[#2A1710]">{r.scan.target.name}</td>
                        <td className="px-5 py-3.5 font-mono text-xs text-[#642016]">
                          <Link href={`/scans/${r.scan.id}`} className="hover:underline">
                            {r.scan.id.slice(0, 8)}...
                          </Link>
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs text-[#57120F]">{r.format}</td>
                        <td className="px-5 py-3.5 text-xs text-[#766B60]">{formatDateTime(r.createdAt)}</td>
                        <td className="px-5 py-3.5 text-right">
                          <a
                            href={`/api/v1/reports/${r.id}/download`}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#57120F]/10 text-[#57120F] text-xs font-medium hover:bg-[#57120F]/20"
                          >
                            <Download className="w-3.5 h-3.5" /> Download
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
