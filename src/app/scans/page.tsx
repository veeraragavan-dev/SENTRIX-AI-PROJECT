import Link from "next/link";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Radar, Plus } from "lucide-react";

export default function ScansPage() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Radar className="w-6 h-6 text-[#00F5A0]" /> Security Scans
            </h1>
            <p className="text-sm text-[#94A3B8]">View scan history, progress, risk scores, and execution logs.</p>
          </div>
          <Link
            href="/scans/new"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#00F5A0] text-[#080D12] font-semibold text-sm"
          >
            <Plus className="w-4 h-4" /> New Scan
          </Link>
        </div>
        <div className="glass-panel rounded-xl p-10 text-center space-y-3">
          <Radar className="w-8 h-8 text-[#94A3B8]/50 mx-auto" />
          <h2 className="font-semibold text-sm">No Scans Executed Yet</h2>
          <p className="text-xs text-[#94A3B8]">
            Verify an API target and launch a safe, non-destructive scan to see live progress and results.
          </p>
        </div>
      </div>
    </DashboardShell>
  );
}
