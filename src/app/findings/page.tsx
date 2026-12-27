import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Bug } from "lucide-react";

export default function FindingsPage() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Bug className="w-6 h-6 text-[#F97316]" /> Vulnerability Findings
          </h1>
          <p className="text-sm text-[#94A3B8]">
            Filter by severity, inspect scanner evidence, and generate AI-assisted remediation guidance.
          </p>
        </div>
        <div className="glass-panel rounded-xl p-10 text-center space-y-2">
          <Bug className="w-8 h-8 text-[#94A3B8]/50 mx-auto" />
          <p className="text-sm font-semibold">No Findings Yet</p>
          <p className="text-xs text-[#94A3B8]">Completed scans will list verified findings here.</p>
        </div>
      </div>
    </DashboardShell>
  );
}
