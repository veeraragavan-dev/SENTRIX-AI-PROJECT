import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ShieldCheck } from "lucide-react";

export default function AdminPage() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2 text-[#2A1710]">
            <ShieldCheck className="w-6 h-6 text-[#57120F]" /> Admin Console
          </h1>
          <p className="text-sm text-[#766B60]">
            Protected by server-side RBAC checks. Monitor users, scans, system health, and audit logs.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {[
            { title: "User Management", desc: "Inspect accounts, roles, verification status, and subscriptions." },
            { title: "Scan Monitoring", desc: "Review global scan execution health and failure rates." },
            { title: "Audit Logs", desc: "Track security-relevant events across tenants." },
          ].map((card) => (
            <div key={card.title} className="glass-panel rounded-2xl p-6 space-y-2">
              <h2 className="font-semibold text-sm text-[#2A1710]">{card.title}</h2>
              <p className="text-xs text-[#766B60]">{card.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
