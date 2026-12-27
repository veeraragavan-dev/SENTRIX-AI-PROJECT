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
  scan: {
    id: string;
    target: { name: string; baseUrl: string };
  };
}

interface CompletedScanItem {
  id: string;
  status: string;
  scanProfile: string;
  riskScore: number | null;
  completedAt: string | null;
  createdAt: string;
  target: { name: string; baseUrl: string };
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
        const done = ((scansJson.data ?? []) as CompletedScanItem[]).filter(
          (s) => s.status === "COMPLETED"
        );
        setCompletedScans(done);
        if (done.length > 0 && !selectedScanId) {
          setSelectedScanId(done[0].id);
        }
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
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <FileText className="w-6 h-6 text-[#00C2FF]" /> Security Reports
            </h1>
            <p className="text-sm text-[#94A3B8]">
              Generate and download audit-ready PDF, JSON, and CSV assessment reports.
            </p>
          </div>
          <button
            onClick={() => {
              setLoading(true);
              void loadData();
            }}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[#243442] text-sm text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#16212B] transition"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>

        {error && (
          <div className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-xs text-[#EF4444] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          </div>
        )}

        {success && (
          <div className="rounded-lg border border-[#00F5A0]/40 bg-[#00F5A0]/10 px-4 py-3 text-xs text-[#00F5A0] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" /> {success}
          </div>
        )}

        {loading ? (
          <div className="glass-panel rounded-xl p-10 text-center">
            <Loader2 className="w-6 h-6 text-[#00F5A0] animate-spin mx-auto" />
            <p className="text-xs text-[#94A3B8] mt-2">Loading completed scans and report history...</p>
          </div>
        ) : completedScans.length === 0 && reports.length === 0 ? (
          <div className="glass-panel rounded-xl p-10 text-center space-y-3">
            <FileText className="w-8 h-8 text-[#94A3B8]/50 mx-auto" />
            <p className="text-sm font-semibold">No Reports Generated</p>
            <p className="text-xs text-[#94A3B8]">
              Complete a security scan first to export PDF, JSON, or CSV reports.
            </p>
            <Link
              href="/scans/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#00F5A0] text-[#080D12] font-semibold text-xs"
            >
              Launch New Scan
            </Link>
          </div>
        ) : (
          <>
            {completedScans.length > 0 && (
              <div className="glass-panel rounded-xl p-6 space-y-4">
                <h2 className="font-semibold text-sm">Generate New Report</h2>
                <div className="flex flex-wrap items-end gap-4">
                  <div className="flex-1 min-w-[260px] space-y-1.5">
                    <label className="text-xs text-[#94A3B8]">Select Completed Scan</label>
                    <select
                      value={selectedScanId}
                      onChange={(e) => setSelectedScanId(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-[#080D12] border border-[#243442] text-sm focus:outline-none focus:border-[#00F5A0]"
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
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#00F5A0]/15 text-[#00F5A0] border border-[#00F5A0]/30 text-xs font-semibold hover:bg-[#00F5A0]/25 disabled:opacity-50 transition"
                      >
                        {generating === fmt ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Download className="w-3.5 h-3.5" />
                        )}
                        Download {fmt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="glass-panel rounded-xl overflow-x-auto">
              <div className="px-5 py-4 border-b border-[#243442] font-semibold text-sm">
                Report History ({reports.length})
              </div>
              {reports.length === 0 ? (
                <div className="px-5 py-8 text-center text-xs text-[#94A3B8]">
                  No reports generated yet. Select a completed scan above and click Download PDF, JSON, or CSV.
                </div>
              ) : (
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#16212B]/60 text-xs uppercase text-[#94A3B8] border-b border-[#243442]">
                    <tr>
                      <th className="px-5 py-3">Report Name</th>
                      <th className="px-5 py-3">Target Name</th>
                      <th className="px-5 py-3">Scan ID</th>
                      <th className="px-5 py-3">Format</th>
                      <th className="px-5 py-3">Generated Date</th>
                      <th className="px-5 py-3 text-right">Download</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#243442]">
                    {reports.map((r) => (
                      <tr key={r.id} className="hover:bg-[#16212B]/40">
                        <td className="px-5 py-3.5 font-mono text-xs">{r.fileName}</td>
                        <td className="px-5 py-3.5">{r.scan.target.name}</td>
                        <td className="px-5 py-3.5 font-mono text-xs text-[#94A3B8]">
                          <Link href={`/scans/${r.scan.id}`} className="hover:text-[#00C2FF] underline">
                            {r.scan.id.slice(0, 8)}...
                          </Link>
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs text-[#00C2FF]">{r.format}</td>
                        <td className="px-5 py-3.5 text-xs text-[#94A3B8]">{formatDateTime(r.createdAt)}</td>
                        <td className="px-5 py-3.5 text-right">
                          <a
                            href={`/api/v1/reports/${r.id}/download`}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#00F5A0]/15 text-[#00F5A0] text-xs hover:bg-[#00F5A0]/25"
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
