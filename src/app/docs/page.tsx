import Link from "next/link";
import { Shield, Terminal } from "lucide-react";

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-[#080D12] text-[#F1F5F9]">
      <header className="border-b border-[#243442] h-16 px-6 flex items-center justify-between max-w-7xl mx-auto">
        <Link href="/" className="flex items-center gap-2 font-bold">
          <Shield className="w-5 h-5 text-[#00F5A0]" /> SENTRIX AI
        </Link>
        <Link href="/dashboard" className="text-sm font-semibold px-4 py-2 rounded-lg border border-[#243442] hover:bg-[#16212B]">
          Open Console
        </Link>
      </header>
      <main className="max-w-4xl mx-auto px-6 py-16 space-y-10">
        <div>
          <h1 className="text-4xl font-bold mb-3">Documentation</h1>
          <p className="text-[#94A3B8]">Quick-start guide for configuring authorized targets, running safe scans, and integrating AI analysis.</p>
        </div>

        <section className="glass-panel rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Terminal className="w-5 h-5 text-[#00F5A0]" /> 1. Register & Verify an API Target
          </h2>
          <p className="text-sm text-[#94A3B8]">
            Navigate to <code className="text-[#00C2FF]">/targets</code> and add your API base URL. Private, loopback, link-local, and cloud metadata IPs are automatically blocked by SSRF guardrails. Verify ownership before launching any scan.
          </p>
        </section>

        <section className="glass-panel rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold">2. Safe Non-Destructive Scanning</h2>
          <p className="text-sm text-[#94A3B8]">
            SENTRIX AI runs bounded HTTP checks for TLS enforcement, security headers, CORS configuration, HTTP methods, information disclosure, and rate-limit indicators. Modules requiring unconfigured credentials are explicitly labeled <code className="text-[#EAB308]">NOT_TESTED</code>.
          </p>
        </section>

        <section className="glass-panel rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold">3. AI Remediation & Reports</h2>
          <p className="text-sm text-[#94A3B8]">
            Click any finding in <code className="text-[#00C2FF]">/findings</code> to generate structured AI remediation guidance backed exclusively by scanner evidence. Export results as PDF, JSON, or CSV from <code className="text-[#00C2FF]">/reports</code>.
          </p>
        </section>
      </main>
    </div>
  );
}
