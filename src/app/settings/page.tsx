import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Settings } from "lucide-react";

export default function SettingsPage() {
  return (
    <DashboardShell>
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Settings className="w-6 h-6 text-[#94A3B8]" /> Settings
          </h1>
          <p className="text-sm text-[#94A3B8]">Manage your profile, password, sessions, notifications, and API keys.</p>
        </div>
        <div className="glass-panel rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-sm">Security Preferences</h2>
          <p className="text-xs text-[#94A3B8]">
            Sessions are stored server-side in PostgreSQL with HTTP-only cookies and encrypted target credentials (AES-256-GCM).
          </p>
        </div>
      </div>
    </DashboardShell>
  );
}
