"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { SeverityBadge, StatusBadge } from "@/components/security/badges";
import { formatDateTime } from "@/lib/utils";
import { ArrowLeft, Loader2, Terminal, Bug, FileText, AlertCircle } from "lucide-react";

interface ScanDetail {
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
  logs: Array<{ timestamp: string; level: string; message: string; module?: string }>;
  target: { id: string; name: string; baseUrl: string };
  modules: Array<{ id: string; moduleName: string; tested: boolean; resultSummary: string | null }>;
  findings: Array<{
    id: string;
    title: string;
    severity: string;
    endpoint: string;
    evidence: string;
    remediation: string;
    owaspCategory: string | null;
    status: string;
  }>;
}

export default function ScanDetailPage() {
  const params = useParams<{ id: string }>();
  const [scan, setScan] = useState<ScanDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [generatingReport, setGeneratingReport] = useState(false);

  const loadScan = useCallback(async () => {
    try {
      const res = await fetch(`/api/v1/scans/${params.id}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error?.message || "Scan not found.");
        return;
      }
      setScan(json.data);
    } catch {
      setError("Network error while loading scan details.");
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    void loadScan();
  }, [loadScan]);

  async function handleExport(format: "PDF" | "JSON" | "CSV") {
    if (!scan) return;
    setGeneratingReport(true);
    try {
      const res = await fetch("/api/v1/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scanId: scan.id, format }),
      });
      const json = await res.json();
      if (res.ok && json.success && json.data?.id) {
        window.open(`/api/v1/reports/${json.data.id}/download`, "_blank");
      }
    } finally {
      setGeneratingReport(false);
    }
  }

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/scans" className="inline-flex items-center gap-2 text-xs text-[#94A3B8] hover:text-[#F1F5F9]">
            <ArrowLeft className="w-4 h-4" /> Back to Scans
          </Link>
          {scan && (
            <div className="flex items-center gap-2">
              {(["PDF", "JSON", "CSV"] as const).map((fmt) => (
                <button
                  key={fmt}
                  disabled={generatingReport}
                  onClick={() => handleExport(fmt)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#243442] text-xs font-mono hover:bg-[#16212B] disabled:opacity-50"
                >
                  <FileText className="w-3.5 h-3.5 text-[#00C2FF]" /> Export {fmt}
                </button>
              ))}
            </div>
          )}
        </div>

        {loading ? (
          <div className="glass-panel rounded-xl p-10 text-center">
            <Loader2 className="w-6 h-6 text-[#00F5A0] animate-spin mx-auto" />
          </div>
        ) : error || !scan ? (
          <div className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-xs text-[#EF4444] flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> {error || "Scan not found."}
          </div>
        ) : (
          <>
            <div className="glass-panel rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold">{scan.target.name}</h1>
                  <p className="font-mono text-xs text-[#00C2FF]">{scan.target.baseUrl}</p>
                </div>
                <StatusBadge status={scan.status} />
              </div>

              <div className="grid sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="text-[#94A3B8]">Risk Score</span>
                  <div className="text-lg font-mono font-bold text-[#00F5A0]">
                    {scan.riskScore !== null ? `${scan.riskScore}/100` : "—"}
                  </div>
                </div>
                <div>
                  <span className="text-[#94A3B8]">Findings</span>
                  <div className="text-lg font-mono font-bold">{scan.findings.length}</div>
                </div>
                <div>
                  <span className="text-[#94A3B8]">Profile</span>
                  <div className="text-sm font-mono">{scan.scanProfile}</div>
                </div>
                <div>
                  <span className="text-[#94A3B8]">Completed</span>
                  <div className="text-sm">{formatDateTime(scan.completedAt ?? scan.createdAt)}</div>
                </div>
              </div>

              {scan.summary && <p className="text-xs text-[#94A3B8] border-t border-[#243442] pt-3">{scan.summary}</p>}
              {scan.errorMessage && <p className="text-xs text-[#EF4444] border-t border-[#243442] pt-3">{scan.errorMessage}</p>}
            </div>

            <div className="glass-panel rounded-xl p-6 space-y-4">
              <h2 className="font-semibold text-sm flex items-center gap-2">
                <Bug className="w-4 h-4 text-[#F97316]" /> Findings ({scan.findings.length})
              </h2>
              {scan.findings.length === 0 ? (
                <p className="text-xs text-[#94A3B8]">No actionable findings were recorded for the executed modules.</p>
              ) : (
                <div className="space-y-3">
                  {scan.findings.map((f) => (
                    <div key={f.id} className="rounded-lg border border-[#243442] bg-[#080D12]/60 p-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-semibold text-sm">{f.title}</div>
                        <SeverityBadge severity={f.severity} />
                      </div>
                      <div className="font-mono text-[11px] text-[#00C2FF]">{f.endpoint}</div>
                      <p className="text-xs text-[#94A3B8]"><strong>Evidence:</strong> {f.evidence}</p>
                      <p className="text-xs text-[#94A3B8]"><strong>Remediation:</strong> {f.remediation}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="glass-panel rounded-xl p-6 space-y-3">
              <h2 className="font-semibold text-sm flex items-center gap-2">
                <Terminal className="w-4 h-4 text-[#00F5A0]" /> Execution Logs
              </h2>
              <div className="rounded-lg bg-[#080D12] border border-[#243442] p-4 font-mono text-xs space-y-1.5 max-h-64 overflow-y-auto">
                {Array.isArray(scan.logs) && scan.logs.length > 0 ? (
                  scan.logs.map((entry, idx) => (
                    <div key={idx} className={entry.level === "error" ? "text-[#EF4444]" : entry.level === "warn" ? "text-[#EAB308]" : "text-[#94A3B8]"}>
                      <span className="text-[#00F5A0]/70">[{entry.timestamp}]</span> {entry.message}
                    </div>
                  ))
                ) : (
                  <div className="text-[#94A3B8]">No execution logs recorded.</div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
