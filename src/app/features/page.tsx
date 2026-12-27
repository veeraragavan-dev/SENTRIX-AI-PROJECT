import Link from "next/link";
import { Shield, CheckCircle2 } from "lucide-react";
import { SCAN_MODULES } from "@/types";

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-[#080D12] text-[#F1F5F9]">
      <header className="border-b border-[#243442] h-16 px-6 flex items-center justify-between max-w-7xl mx-auto">
        <Link href="/" className="flex items-center gap-2 font-bold">
          <Shield className="w-5 h-5 text-[#00F5A0]" /> SENTRIX AI
        </Link>
        <Link href="/register" className="text-sm font-semibold px-4 py-2 rounded-lg bg-[#00F5A0] text-[#080D12]">
          Start Free
        </Link>
      </header>
      <main className="max-w-5xl mx-auto px-6 py-16 space-y-10">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold">Platform Capabilities</h1>
          <p className="text-[#94A3B8]">Every module is designed for authorized, non-destructive defensive assessment.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-5">
          {SCAN_MODULES.map((m) => (
            <div key={m.id} className="glass-panel rounded-xl p-5 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#00F5A0] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-semibold text-base">{m.label}</h2>
                <p className="text-sm text-[#94A3B8] mt-1">{m.description}</p>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
