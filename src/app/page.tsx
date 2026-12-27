import Link from "next/link";
import {
  Shield,
  ShieldCheck,
  Brain,
  Zap,
  BarChart3,
  Rocket,
  BookOpen,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const HERO_CARDS = [
  { icon: ShieldCheck, label: "Real-Time Scanning" },
  { icon: Brain, label: "AI-Powered Analysis" },
  { icon: Zap, label: "Instant Remediation" },
  { icon: BarChart3, label: "Enterprise Ready" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen w-full bg-[#070B10] text-[#F1F5F9] overflow-x-hidden">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#00FFA3]/25 bg-[#070B10]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 font-bold tracking-wider shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#00FFA3]/15 border border-[#00FFA3]/40 flex items-center justify-center text-[#00FFA3] shadow-[0_0_16px_-4px_rgba(0,255,163,0.45)]">
              <Shield className="w-4 h-4" />
            </div>
            <span className="whitespace-nowrap">
              SENTRIX <span className="text-[#00FFA3]">AI</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm text-[#CBD5E1]">
            <Link href="/features" className="hover:text-[#00FFA3] transition whitespace-nowrap">
              Features
            </Link>
            <Link href="/pricing" className="hover:text-[#00FFA3] transition whitespace-nowrap">
              Pricing
            </Link>
            <Link href="/docs" className="hover:text-[#00FFA3] transition whitespace-nowrap">
              Docs
            </Link>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/login"
              className="text-sm text-[#CBD5E1] hover:text-[#F1F5F9] px-3 py-1.5 transition whitespace-nowrap"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-full bg-[#00FFA3] text-[#070B10] hover:bg-[#00FFA3]/90 shadow-[0_0_20px_-6px_rgba(0,255,163,0.6)] transition whitespace-nowrap"
            >
              Start Free <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Full-Bleed Hero Section */}
      <section
        className="relative w-full min-h-[calc(100vh-4rem)] flex items-center border-b border-[#1E2D3D] overflow-hidden"
        style={{
          backgroundImage: "url('/images/sentrix-hero-hacker.png')",
          backgroundSize: "cover",
          backgroundPosition: "left center",
          backgroundRepeat: "no-repeat",
        }}
      >
        {/* Dark gradient overlay: keeps left hacker crisp, darkens right half for text legibility */}
        <div className="absolute inset-0 bg-[#070B10]/75 lg:bg-gradient-to-r lg:from-[#070B10]/10 lg:via-[#070B10]/65 lg:to-[#070B10]/95 pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-6 py-16 w-full grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          {/* Left Spacer (reveals full-bleed hooded hacker & monitors on desktop) */}
          <div className="hidden lg:block" />

          {/* Right Content Column */}
          <div className="w-full space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#00FFA3]/40 bg-[#070B10]/75 text-[#00FFA3] text-xs font-mono tracking-wide backdrop-blur-sm">
              <span className="w-2 h-2 rounded-full bg-[#00FFA3] animate-pulse shrink-0" />
              <span>AI-POWERED API SECURITY PLATFORM</span>
            </div>

            <h1
              className="font-bold tracking-tight leading-[1.12] text-[#F1F5F9]"
              style={{ fontSize: "clamp(2.25rem, 4.6vw, 3.85rem)" }}
            >
              Secure Every API.
              <br />
              <span className="text-[#00FFA3]">Detect</span> Every Risk.
            </h1>

            <p className="text-base sm:text-lg text-[#CBD5E1] leading-relaxed max-w-xl">
              SENTRIX AI helps security and engineering teams discover exposed API risks, prevent misconfigurations, and turn verified scanner evidence into developer-ready remediation.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#00FFA3] text-[#070B10] font-semibold text-sm hover:bg-[#00FFA3]/90 shadow-[0_0_28px_-6px_rgba(0,255,163,0.65)] transition whitespace-nowrap"
              >
                <Rocket className="w-4 h-4 shrink-0" />
                <span>Launch Security Console</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <Link
                href="/docs"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-[#243442] bg-[#070B10]/80 backdrop-blur-sm text-[#F1F5F9] font-medium text-sm hover:border-[#00D9FF]/50 hover:bg-[#121B26] transition whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4 shrink-0 text-[#00D9FF]" />
                <span>Read Documentation</span>
              </Link>
            </div>

            {/* 4 Feature Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
              {HERO_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.label}
                    className="rounded-xl border border-[#00FFA3]/20 bg-[#070B10]/80 backdrop-blur-sm p-3.5 text-center space-y-2 hover:border-[#00FFA3]/50 transition"
                  >
                    <Icon className="w-5 h-5 text-[#00FFA3] mx-auto" />
                    <div className="text-xs font-medium text-[#E2E8F0] leading-snug">
                      {card.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Security Commitments */}
      <section className="bg-[#0C121A]/50 border-b border-[#1E2D3D]">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 py-12 grid md:grid-cols-3 gap-6 text-sm">
          {[
            "Ownership verification required prior to every scan",
            "Automatic SSRF protection blocking private & metadata IPs",
            "Zero destructive payloads or data extraction tests",
          ].map((item) => (
            <div key={item} className="flex items-start gap-2.5 text-[#94A3B8]">
              <CheckCircle2 className="w-4 h-4 text-[#00FFA3] shrink-0 mt-0.5" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 text-center text-xs text-[#94A3B8]">
        © {new Date().getFullYear()} SENTRIX AI. Authorized API Security Testing Platform.
      </footer>
    </div>
  );
}
