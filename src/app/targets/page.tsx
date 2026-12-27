"use client";

import { useState, useEffect } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { StatusBadge } from "@/components/security/badges";
import { Crosshair, Plus, CheckCircle2, Trash2 } from "lucide-react";

interface TargetItem {
  id: string;
  name: string;
  baseUrl: string;
  authorizationStatus: string;
  verificationMethod: string;
  _count?: { endpoints: number; scans: number; findings: number };
}

export default function TargetsPage() {
  const [targets, setTargets] = useState<TargetItem[]>([]);
  const [name, setName] = useState("");
  const [baseUrl, setBaseUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadTargets() {
    const res = await fetch("/api/v1/targets");
    if (res.ok) {
      const json = await res.json();
      setTargets(json.data ?? []);
    }
  }

  useEffect(() => {
    void loadTargets();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/v1/targets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, baseUrl }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error?.message || "Failed to add target.");
        return;
      }
      setName("");
      setBaseUrl("");
      await loadTargets();
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(id: string) {
    await fetch(`/api/v1/targets/${id}/verify`, { method: "POST" });
    await loadTargets();
  }

  async function handleDelete(id: string) {
    await fetch(`/api/v1/targets/${id}`, { method: "DELETE" });
    await loadTargets();
  }

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Crosshair className="w-6 h-6 text-[#00C2FF]" /> API Targets
          </h1>
          <p className="text-sm text-[#94A3B8]">
            Manage and verify ownership of API endpoints before running security assessments.
          </p>
        </div>

        <form onSubmit={handleCreate} className="glass-panel rounded-xl p-5 grid md:grid-cols-3 gap-4 items-end">
          <div className="space-y-1">
            <label className="text-xs text-[#94A3B8]">Target Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Production Orders API"
              className="w-full px-3 py-2 rounded-lg bg-[#080D12] border border-[#243442] text-sm focus:outline-none focus:border-[#00F5A0]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-[#94A3B8]">Base URL (HTTPS)</label>
            <input
              required
              type="url"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://api.yourdomain.com"
              className="w-full px-3 py-2 rounded-lg bg-[#080D12] border border-[#243442] text-sm focus:outline-none focus:border-[#00F5A0]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#00F5A0] text-[#080D12] font-semibold text-sm hover:bg-[#00F5A0]/90"
          >
            <Plus className="w-4 h-4" /> Add Target
          </button>
          {error && <p className="md:col-span-3 text-xs text-[#EF4444]">{error}</p>}
        </form>

        <div className="glass-panel rounded-xl overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#16212B]/60 text-xs uppercase text-[#94A3B8] border-b border-[#243442]">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Base URL</th>
                <th className="px-5 py-3">Authorization</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#243442]">
              {targets.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-[#94A3B8] text-xs">
                    No API targets registered yet. Sign in and add your first authorized target above.
                  </td>
                </tr>
              ) : (
                targets.map((t) => (
                  <tr key={t.id} className="hover:bg-[#16212B]/40">
                    <td className="px-5 py-3.5 font-medium">{t.name}</td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#00C2FF]">{t.baseUrl}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={t.authorizationStatus} />
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      {t.authorizationStatus !== "VERIFIED" && (
                        <button
                          onClick={() => handleVerify(t.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#00F5A0]/15 text-[#00F5A0] text-xs hover:bg-[#00F5A0]/25"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Verify
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(t.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#EF4444]/15 text-[#EF4444] text-xs hover:bg-[#EF4444]/25"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
