"use client";

import { useState, useEffect } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { SeverityBadge, StatusBadge } from "@/components/security/badges";
import { Bug, Loader2, AlertCircle } from "lucide-react";

interface FindingItem {
  id: string;
  title: string;
  severity: string;
  status: string;
  endpoint: string;
  evidence: string;
  remediation: string;
  owaspCategory: string | null;
  target: { name: string; baseUrl: string };
}

export default function FindingsPage() {
  const [findings, setFindings] = useState<FindingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [severityFilter, setSeverityFilter] = useState("");

  useEffect(() => {
    const query = severityFilter ? `?severity=${severityFilter}` : "";
    setLoading(true);
    fetch(`/api/v1/findings${query}`, { cache: "no-store" })
      .then(async (r) => {
        const json = await r.json();
        if (!r.ok || !json.success) {
          setError(json.error?.message || "Failed to load findings.");
          return;
        }
        setFindings(json.data ?? []);
      })
      .catch(() => setError("Network error while loading findings."))
      .finally(() => setLoading(false));
  }, [severityFilter]);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Bug className="w-6 h-6 text-[#F97316]" /> Vulnerability Findings
            </h1>
            <p className="text-sm text-[#94A3B8]">
              Filter by severity, inspect scanner evidence, and review remediation guidance.
            </p>
          </div>
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#101820] border border-[#243442] text-xs"
          >
            <option value="">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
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
        ) : findings.length === 0 ? (
          <div className="glass-panel rounded-xl p-10 text-center space-y-2">
            <Bug className="w-8 h-8 text-[#94A3B8]/50 mx-auto" />
            <p className="text-sm font-semibold">No Findings Yet</p>
            <p className="text-xs text-[#94A3B8]">Completed scans will list verified findings here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {findings.map((f) => (
              <div key={f.id} className="glass-panel rounded-xl p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-semibold text-sm">{f.title}</h2>
                    <div className="font-mono text-[11px] text-[#00C2FF]">{f.endpoint}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <SeverityBadge severity={f.severity} />
                    <StatusBadge status={f.status} />
                  </div>
                </div>
                <p className="text-xs text-[#94A3B8]"><strong>Evidence:</strong> {f.evidence}</p>
                <p className="text-xs text-[#94A3B8]"><strong>Remediation:</strong> {f.remediation}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
