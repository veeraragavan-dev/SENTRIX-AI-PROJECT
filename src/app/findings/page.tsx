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
            <h1 className="text-2xl font-semibold flex items-center gap-2 text-[#2A1710]">
              <Bug className="w-6 h-6 text-[#57120F]" /> Vulnerability Findings
            </h1>
            <p className="text-sm text-[#766B60]">
              Filter by severity, inspect scanner evidence, and review remediation guidance.
            </p>
          </div>
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-[#FFFEFC] border border-[#D8CDB5] text-xs text-[#2A1710] focus:outline-none focus:border-[#57120F]"
          >
            <option value="">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>

        {error && (
          <div className="rounded-xl border border-[#57120F]/30 bg-[#57120F]/10 px-4 py-3 text-xs text-[#57120F] flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> {error}
          </div>
        )}

        {loading ? (
          <div className="glass-panel rounded-2xl p-10 text-center">
            <Loader2 className="w-6 h-6 text-[#57120F] animate-spin mx-auto" />
          </div>
        ) : findings.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center space-y-2">
            <Bug className="w-8 h-8 text-[#766B60]/50 mx-auto" />
            <p className="text-sm font-semibold text-[#2A1710]">No Findings Yet</p>
            <p className="text-xs text-[#766B60]">Completed scans will list verified findings here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {findings.map((f) => (
              <div key={f.id} className="glass-panel rounded-2xl p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-semibold text-sm text-[#2A1710]">{f.title}</h2>
                    <div className="font-mono text-[11px] text-[#642016]">{f.endpoint}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <SeverityBadge severity={f.severity} />
                    <StatusBadge status={f.status} />
                  </div>
                </div>
                <p className="text-xs text-[#766B60]"><strong className="text-[#2A1710]">Evidence:</strong> {f.evidence}</p>
                <p className="text-xs text-[#766B60]"><strong className="text-[#2A1710]">Remediation:</strong> {f.remediation}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
