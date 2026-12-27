import Link from "next/link";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Shield, Radar, Bug, Crosshair, AlertTriangle, Plus } from "lucide-react";

export default function DashboardPage() {
  const metrics = [
    { label: "Security Score", value: "—", hint: "Connect DB & run a scan", icon: Shield, color: "text-[#00F5A0]" },
    { label: "API Targets", value: "0", hint: "Add an authorized target", icon: Crosshair, color: "text-[#00C2FF]" },
    { label: "Completed Scans", value: "0", hint: "Non-destructive checks", icon: Radar, color: "text-[#00F5A0]" },
    { label: "Critical Findings", value: "0", hint: "Immediate priority", icon: AlertTriangle, color: "text-[#EF4444]" },
  ];

  return (
    <DashboardShell>
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Security Overview</h1>
            <p className="text-sm text-[#94A3B8]">
              Monitor authorized API targets, active security scans, and verified findings.
            </p>
          </div>
          <Link
            href="/scans/new"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#00F5A0] text-[#080D12] font-semibold text-sm hover:bg-[#00F5A0]/90 transition"
          >
            <Plus className="w-4 h-4" />
            New Security Scan
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {metrics.map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.label} className="glass-panel rounded-xl p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#94A3B8]">{m.label}</span>
                  <Icon className={`w-4 h-4 ${m.color}`} />
                </div>
                <div className="text-3xl font-bold font-mono">{m.value}</div>
                <div className="text-xs text-[#94A3B8]">{m.hint}</div>
              </div>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="glass-panel rounded-xl p-6 space-y-4">
            <h2 className="font-semibold flex items-center gap-2">
              <Radar className="w-4 h-4 text-[#00C2FF]" /> Quick Start Checklist
            </h2>
            <ol className="space-y-3 text-sm text-[#94A3B8]">
              <li>
                <Link href="/targets" className="text-[#00F5A0] hover:underline font-medium">
                  1. Add an API Target
                </Link>{" "}
                — Register your HTTPS API base URL and verify ownership.
              </li>
              <li>
                <Link href="/scans/new" className="text-[#00F5A0] hover:underline font-medium">
                  2. Launch a Safe Scan
                </Link>{" "}
                — Select non-destructive OWASP assessment modules.
              </li>
              <li>
                <Link href="/findings" className="text-[#00F5A0] hover:underline font-medium">
                  3. Review AI Remediation
                </Link>{" "}
                — Inspect evidence-backed explanations and hardening code.
              </li>
              <li>
                <Link href="/reports" className="text-[#00F5A0] hover:underline font-medium">
                  4. Export PDF / CSV Report
                </Link>{" "}
                — Download audit-ready executive summaries.
              </li>
            </ol>
          </div>

          <div className="glass-panel rounded-xl p-6 flex flex-col items-center justify-center text-center space-y-3 min-h-[200px]">
            <Bug className="w-8 h-8 text-[#94A3B8]/50" />
            <h3 className="font-semibold text-sm">No Findings Recorded Yet</h3>
            <p className="text-xs text-[#94A3B8] max-w-xs">
              Run your first authorized API security scan to populate severity distribution and findings telemetry.
            </p>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
