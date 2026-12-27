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
          <h1 className="text-2xl font-semibold flex items-center gap-2 text-[#2A1710]">
            <Crosshair className="w-6 h-6 text-[#57120F]" /> API Targets
          </h1>
          <p className="text-sm text-[#766B60]">
            Manage and verify ownership of API endpoints before running security assessments.
          </p>
        </div>

        <form onSubmit={handleCreate} className="glass-panel rounded-2xl p-5 grid md:grid-cols-3 gap-4 items-end">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#2A1710]">Target Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Production Orders API"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFC] border border-[#D8CDB5] text-sm text-[#2A1710] placeholder-[#918579] focus:outline-none focus:border-[#57120F]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#2A1710]">Base URL (HTTPS)</label>
            <input
              required
              type="url"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://api.yourdomain.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFC] border border-[#D8CDB5] text-sm text-[#2A1710] placeholder-[#918579] focus:outline-none focus:border-[#57120F]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#57120F] text-[#F5F0E6] font-medium text-sm hover:bg-[#642016] disabled:opacity-50 transition"
          >
            <Plus className="w-4 h-4" /> Add Target
          </button>
          {error && <p className="md:col-span-3 text-xs text-[#57120F]">{error}</p>}
        </form>

        <div className="glass-panel rounded-2xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#EFE8DA]/60 text-xs uppercase text-[#766B60] border-b border-[#D8CDB5]">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Base URL</th>
                <th className="px-5 py-3">Authorization</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8CDB5]">
              {targets.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-[#766B60] text-xs">
                    No API targets registered yet. Add your first authorized target above.
                  </td>
                </tr>
              ) : (
                targets.map((t) => (
                  <tr key={t.id} className="hover:bg-[#EFE8DA]/40">
                    <td className="px-5 py-3.5 font-medium text-[#2A1710]">{t.name}</td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#642016]">{t.baseUrl}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={t.authorizationStatus} />
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      {t.authorizationStatus !== "VERIFIED" && (
                        <button
                          onClick={() => handleVerify(t.id)}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#57120F]/10 text-[#57120F] text-xs font-medium hover:bg-[#57120F]/20"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Verify
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(t.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#57120F] text-[#F5F0E6] text-xs hover:bg-[#642016]"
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
