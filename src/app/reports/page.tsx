"use client";

import { useState, useEffect } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { formatDateTime } from "@/lib/utils";
import { FileText, Download, Loader2, AlertCircle } from "lucide-react";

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

export default function ReportsPage() {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/v1/reports", { cache: "no-store" })
      .then(async (r) => {
        const json = await r.json();
        if (!r.ok || !json.success) {
          setError(json.error?.message || "Failed to load reports.");
          return;
        }
        setReports(json.data ?? []);
      })
      .catch(() => setError("Network error while loading reports."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileText className="w-6 h-6 text-[#00C2FF]" /> Security Reports
          </h1>
          <p className="text-sm text-[#94A3B8]">
            Generate and download audit-ready PDF, JSON, and CSV assessment reports.
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-xs text-[#EF4444] flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> {error}
          </div>
        )}

        {loading ? (
          <div className="glass-panel rounded-xl p-10 text-center">
            <Loader2 className="w-6 h-6 text-[#00F5A0] animate-spin mx-auto" />
          </div>
        ) : reports.length === 0 ? (
          <div className="glass-panel rounded-xl p-10 text-center space-y-2">
            <FileText className="w-8 h-8 text-[#94A3B8]/50 mx-auto" />
            <p className="text-sm font-semibold">No Reports Generated</p>
            <p className="text-xs text-[#94A3B8]">
              Open any completed scan in Security Scans to export PDF, JSON, or CSV reports.
            </p>
          </div>
        ) : (
          <div className="glass-panel rounded-xl overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#16212B]/60 text-xs uppercase text-[#94A3B8] border-b border-[#243442]">
                <tr>
                  <th className="px-5 py-3">File</th>
                  <th className="px-5 py-3">Target</th>
                  <th className="px-5 py-3">Format</th>
                  <th className="px-5 py-3">Created</th>
                  <th className="px-5 py-3 text-right">Download</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#243442]">
                {reports.map((r) => (
                  <tr key={r.id} className="hover:bg-[#16212B]/40">
                    <td className="px-5 py-3.5 font-mono text-xs">{r.fileName}</td>
                    <td className="px-5 py-3.5">{r.scan.target.name}</td>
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
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
