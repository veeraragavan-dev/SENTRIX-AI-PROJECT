"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { SCAN_MODULES } from "@/types";
import { Radar, Loader2, AlertCircle } from "lucide-react";

interface TargetOption {
  id: string;
  name: string;
  baseUrl: string;
  authorizationStatus: string;
}

export default function NewScanPage() {
  const router = useRouter();
  const [targets, setTargets] = useState<TargetOption[]>([]);
  const [targetsLoading, setTargetsLoading] = useState(true);
  const [targetId, setTargetId] = useState("");
  const [scanProfile, setScanProfile] = useState("STANDARD");
  const [selectedModules, setSelectedModules] = useState<string[]>([
    "tls_config",
    "security_headers",
    "cors_config",
    "http_methods",
    "info_disclosure",
    "rate_limit",
  ]);
  const [authorizationAck, setAuthorizationAck] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/v1/targets", { cache: "no-store" })
      .then(async (r) => {
        const json = await r.json();
        if (!r.ok || !json.success) {
          setError(json.error?.message || "Please sign in to view your verified targets.");
          return;
        }
        const list = (json.data ?? []) as TargetOption[];
        const verifiedTargets = list.filter((t) => t.authorizationStatus === "VERIFIED");
        setTargets(verifiedTargets);
        if (verifiedTargets.length > 0) {
          setTargetId(verifiedTargets[0].id);
        }
      })
      .catch(() => setError("Network error while loading API targets."))
      .finally(() => setTargetsLoading(false));
  }, []);

  function toggleModule(id: string) {
    setSelectedModules((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  }

  async function handleStart(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/v1/scans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetId,
          scanProfile,
          allowedModules: selectedModules,
          rateLimitRps: 2,
          maxDurationSec: 60,
          authorizationAck,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error?.message || "Failed to start scan.");
        return;
      }
      if (json.data?.id) {
        router.push(`/scans/${json.data.id}`);
      } else {
        router.push("/scans");
      }
    } catch {
      setError("Network error while starting scan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardShell>
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Radar className="w-6 h-6 text-[#00F5A0]" /> Launch New Security Scan
          </h1>
          <p className="text-sm text-[#94A3B8]">
            Configure bounded, non-destructive security checks against a verified target.
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-2.5 text-xs text-[#EF4444] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!targetsLoading && targets.length === 0 && (
          <div className="rounded-lg border border-[#EAB308]/40 bg-[#EAB308]/10 px-4 py-3 text-xs text-[#EAB308]">
            No verified API targets found. Go to{" "}
            <Link href="/targets" className="underline font-semibold">
              API Targets
            </Link>
            , add your target URL, and click <strong>Verify</strong> before launching a scan.
          </div>
        )}

        <form onSubmit={handleStart} className="glass-panel rounded-xl p-6 space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#94A3B8]">Authorized Target</label>
              <select
                required
                disabled={targetsLoading || targets.length === 0}
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#080D12] border border-[#243442] text-sm focus:outline-none focus:border-[#00F5A0] disabled:opacity-50"
              >
                {targetsLoading ? (
                  <option value="">Loading verified targets...</option>
                ) : targets.length === 0 ? (
                  <option value="">No verified targets available</option>
                ) : (
                  targets.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.baseUrl})
                    </option>
                  ))
                )}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#94A3B8]">Scan Profile</label>
              <select
                value={scanProfile}
                onChange={(e) => setScanProfile(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#080D12] border border-[#243442] text-sm focus:outline-none focus:border-[#00F5A0]"
              >
                <option value="QUICK">Quick</option>
                <option value="STANDARD">Standard</option>
                <option value="DEEP">Deep</option>
                <option value="COMPLIANCE">Compliance</option>
              </select>
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="text-xs font-medium text-[#94A3B8]">Allowed Assessment Modules</label>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {SCAN_MODULES.map((m) => (
                <label
                  key={m.id}
                  className="flex items-start gap-2.5 p-3 rounded-lg border border-[#243442] bg-[#080D12]/60 cursor-pointer hover:border-[#00F5A0]/40"
                >
                  <input
                    type="checkbox"
                    checked={selectedModules.includes(m.id)}
                    onChange={() => toggleModule(m.id)}
                    className="accent-[#00F5A0] mt-0.5"
                  />
                  <div>
                    <div className="text-xs font-semibold">{m.label}</div>
                    <div className="text-[11px] text-[#94A3B8]">{m.description}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[#94A3B8] cursor-pointer">
            <input
              type="checkbox"
              required
              checked={authorizationAck}
              onChange={(e) => setAuthorizationAck(e.target.checked)}
              className="accent-[#00F5A0] mt-0.5"
            />
            I confirm that I own or have explicit written authorization to perform non-destructive security testing against the selected API target.
          </label>

          <button
            type="submit"
            disabled={loading || !targetId || selectedModules.length === 0}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#00F5A0] text-[#080D12] font-semibold text-sm hover:bg-[#00F5A0]/90 disabled:opacity-50"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? "Running Safe Scan..." : "Start Safe Scan"}
          </button>
        </form>
      </div>
    </DashboardShell>
  );
}
