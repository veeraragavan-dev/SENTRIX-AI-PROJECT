import Link from "next/link";
import { Shield, Radar, Sparkles, Lock, FileCheck2, ArrowRight, CheckCircle2 } from "lucide-react";

const FEATURES = [
  {
    icon: Radar,
    title: "Authorized API Discovery",
    desc: "Import OpenAPI specs and verify target ownership before executing any bounded, non-destructive security checks.",
  },
  {
    icon: Lock,
    title: "OWASP API Top 10 Coverage",
    desc: "Assess security headers, TLS enforcement, CORS posture, HTTP methods, information disclosure, and rate-limit indicators.",
  },
  {
    icon: Sparkles,
    title: "AI Remediation Intelligence",
    desc: "Convert verified scanner evidence into clear root-cause explanations, business impact, and copy-paste hardening code.",
  },
  {
    icon: FileCheck2,
    title: "Executive PDF, JSON & CSV",
    desc: "Generate audit-ready reports documenting scores, findings, remediation steps, and explicitly labeled untested modules.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#080D12] text-[#F1F5F9]">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#243442]/80 bg-[#080D12]/80 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-bold tracking-wider">
            <div className="w-8 h-8 rounded-lg bg-[#00F5A0]/15 border border-[#00F5A0]/40 flex items-center justify-center text-[#00F5A0]">
              <Shield className="w-4 h-4" />
            </div>
            <span>SENTRIX <span className="text-[#00F5A0]">AI</span></span>
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-sm text-[#94A3B8]">
            <Link href="/features" className="hover:text-[#F1F5F9] transition">Features</Link>
            <Link href="/pricing" className="hover:text-[#F1F5F9] transition">Pricing</Link>
            <Link href="/docs" className="hover:text-[#F1F5F9] transition">Docs</Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-[#94A3B8] hover:text-[#F1F5F9] px-3 py-1.5 transition">
              Sign In
            </Link>
            <Link
              href="/register"
              className="text-sm font-semibold px-4 py-2 rounded-lg bg-[#00F5A0] text-[#080D12] hover:bg-[#00F5A0]/90 transition"
            >
              Start Free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="cyber-grid border-b border-[#243442]">
        <div className="max-w-7xl mx-auto px-6 py-24 md:py-32 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#00F5A0]/30 bg-[#00F5A0]/10 text-[#00F5A0] text-xs font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00F5A0] animate-pulse" />
            AUTHORIZED NON-DESTRUCTIVE API SECURITY
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight max-w-4xl mx-auto leading-tight">
            Secure Every API.{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00F5A0] to-[#00C2FF]">
              Detect Every Risk.
            </span>
          </h1>
          <p className="text-lg text-[#94A3B8] max-w-2xl mx-auto">
            SENTRIX AI helps security and engineering teams discover exposed API risks, prevent misconfigurations, and turn verified scanner evidence into developer-ready remediation.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#00F5A0] text-[#080D12] font-semibold hover:bg-[#00F5A0]/90 transition"
            >
              Launch Security Console
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/docs"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#243442] bg-[#101820] text-[#F1F5F9] font-medium hover:bg-[#16212B] transition"
            >
              Read Documentation
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-14 space-y-2">
          <h2 className="text-3xl font-bold">Built for Defensive API Security</h2>
          <p className="text-[#94A3B8]">Strict SSRF guardrails, tenant isolation, and evidence-backed AI analysis.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="glass-panel rounded-xl p-6 space-y-3 hover:border-[#00F5A0]/40 transition">
                <div className="w-10 h-10 rounded-lg bg-[#00C2FF]/10 border border-[#00C2FF]/30 flex items-center justify-center text-[#00C2FF]">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-base">{f.title}</h3>
                <p className="text-sm text-[#94A3B8] leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Security Commitments */}
      <section className="border-t border-[#243442] bg-[#101820]/40">
        <div className="max-w-5xl mx-auto px-6 py-16 grid md:grid-cols-3 gap-6 text-sm">
          {[
            "Ownership verification required prior to every scan",
            "Automatic SSRF protection blocking private & metadata IPs",
            "Zero destructive payloads or data extraction tests",
          ].map((item) => (
            <div key={item} className="flex items-start gap-2.5 text-[#94A3B8]">
              <CheckCircle2 className="w-4 h-4 text-[#00F5A0] shrink-0 mt-0.5" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#243442] py-8 px-6 text-center text-xs text-[#94A3B8]">
        © {new Date().getFullYear()} SENTRIX AI. Authorized API Security Testing Platform.
      </footer>
    </div>
  );
}
