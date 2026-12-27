import { DashboardShell } from "@/components/layout/dashboard-shell";
import { FileText } from "lucide-react";

export default function ReportsPage() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileText className="w-6 h-6 text-[#00C2FF]" /> Security Reports
          </h1>
          <p className="text-sm text-[#94A3B8]">Generate and download audit-ready PDF, JSON, and CSV assessment reports.</p>
        </div>
        <div className="glass-panel rounded-xl p-10 text-center space-y-2">
          <FileText className="w-8 h-8 text-[#94A3B8]/50 mx-auto" />
          <p className="text-sm font-semibold">No Reports Generated</p>
          <p className="text-xs text-[#94A3B8]">Complete a scan to export PDF, JSON, or CSV reports.</p>
        </div>
      </div>
    </DashboardShell>
  );
}
