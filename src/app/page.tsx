import Link from "next/link";
import { Shield, ArrowRight, Radar, Sparkles, FileText, CheckCircle2 } from "lucide-react";

const CAPABILITIES = [
  {
    icon: Radar,
    title: "Non-Destructive Scanning",
    desc: "Assess TLS enforcement, security headers, CORS posture, HTTP methods, and rate-limit indicators safely.",
  },
  {
    icon: Sparkles,
    title: "AI-Guided Remediation",
    desc: "Transform verified scanner evidence into clear explanations, business impact, and hardening code.",
  },
  {
    icon: FileText,
    title: "Executive Reporting",
    desc: "Export audit-ready PDF, JSON, and CSV reports with documented risk scores and OWASP mappings.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F5F0E6] text-[#2A1710]">
      {/* Clean Apple-style Navbar (No Pricing) */}
      <header className="sticky top-0 z-40 border-b border-[#D8CDB5] bg-[#F5F0E6]/85 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
            <div className="w-8 h-8 rounded-xl bg-[#57120F] flex items-center justify-center text-[#F5F0E6]">
              <Shield className="w-4 h-4" />
            </div>
            <span>
              SENTRIX <span className="text-[#57120F]">AI</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm text-[#2A1710]/70">
            <Link href="/features" className="hover:text-[#57120F] transition">
              Features
            </Link>
            <Link href="/docs" className="hover:text-[#57120F] transition">
              Docs
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-[#2A1710]/80 hover:text-[#57120F] px-3 py-1.5 transition">
              Sign In
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-full bg-[#57120F] text-[#F5F0E6] hover:bg-[#642016] transition"
            >
              Get Started <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 py-24 md:py-32 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#D8CDB5] bg-white/70 text-[#57120F] text-xs font-medium">
          AI-Powered API Security Platform
        </div>
        <h1
          className="font-semibold tracking-tight leading-[1.08] text-[#2A1710] max-w-3xl mx-auto"
          style={{ fontSize: "clamp(2.5rem, 5vw, 4.25rem)" }}
        >
          Secure Every API.
          <br />
          <span className="text-[#57120F]">Detect Every Risk.</span>
        </h1>
        <p className="text-base sm:text-lg text-[#2A1710]/70 max-w-2xl mx-auto leading-relaxed">
          An elegant, non-destructive API security platform that discovers configuration risks, verifies authorization, and delivers developer-ready remediation.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#57120F] text-[#F5F0E6] font-medium text-sm hover:bg-[#642016] transition shadow-sm"
          >
            Launch Console <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/docs"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full border border-[#D8CDB5] bg-white/70 text-[#2A1710] font-medium text-sm hover:border-[#642016] transition"
          >
            Read Documentation
          </Link>
        </div>
      </section>

      {/* Capabilities */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="grid md:grid-cols-3 gap-6">
          {CAPABILITIES.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.title} className="glass-panel rounded-2xl p-7 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#57120F]/10 flex items-center justify-center text-[#57120F]">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-semibold text-base text-[#2A1710]">{c.title}</h2>
                <p className="text-sm text-[#2A1710]/65 leading-relaxed">{c.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Commitments */}
      <section className="border-t border-[#D8CDB5] bg-[#EFE8DA]/60">
        <div className="max-w-5xl mx-auto px-6 py-12 grid md:grid-cols-3 gap-6 text-sm text-[#2A1710]/75">
          {[
            "Ownership verification before every scan",
            "Strict SSRF protection blocking private IPs",
            "Zero destructive payloads or data extraction",
          ].map((item) => (
            <div key={item} className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#57120F] shrink-0 mt-0.5" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#D8CDB5] py-8 px-6 text-center text-xs text-[#2A1710]/55">
        © {new Date().getFullYear()} SENTRIX AI. Authorized API Security Testing Platform.
      </footer>
    </div>
  );
}
