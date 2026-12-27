import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ShieldCheck } from "lucide-react";

export default function AdminPage() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-[#00F5A0]" /> Admin Console
          </h1>
          <p className="text-sm text-[#94A3B8]">
            Protected by server-side RBAC checks (`requireApiAdmin`). Monitor users, scans, system health, and audit logs.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {[
            { title: "User Management", desc: "Inspect accounts, roles, verification status, and subscriptions." },
            { title: "Scan Monitoring", desc: "Review global scan execution health and failure rates." },
            { title: "Audit Logs", desc: "Track security-relevant events across tenants." },
          ].map((card) => (
            <div key={card.title} className="glass-panel rounded-xl p-5 space-y-2">
              <h2 className="font-semibold text-sm">{card.title}</h2>
              <p className="text-xs text-[#94A3B8]">{card.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
