import Link from "next/link";
import { Shield, Check } from "lucide-react";

const PLANS = [
  {
    name: "Free",
    price: "$0",
    desc: "For individual developers securing side projects.",
    features: ["Up to 3 API targets", "10 safe scans / month", "JSON & CSV exports", "Standard OWASP checks"],
  },
  {
    name: "Professional",
    price: "$49",
    desc: "For security-minded engineering teams.",
    highlight: true,
    features: ["Up to 25 API targets", "Unlimited safe scans", "AI remediation analysis", "PDF executive reports"],
  },
  {
    name: "Enterprise",
    price: "Custom",
    desc: "For organizations needing governance & scale.",
    features: ["Unlimited API targets", "Dedicated worker queues", "SSO & custom RBAC", "Audit logs & SLA"],
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#080D12] text-[#F1F5F9]">
      <header className="border-b border-[#243442] h-16 px-6 flex items-center justify-between max-w-7xl mx-auto">
        <Link href="/" className="flex items-center gap-2 font-bold">
          <Shield className="w-5 h-5 text-[#00F5A0]" /> SENTRIX AI
        </Link>
        <Link href="/register" className="text-sm font-semibold px-4 py-2 rounded-lg bg-[#00F5A0] text-[#080D12]">
          Get Started
        </Link>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-14 space-y-2">
          <h1 className="text-4xl font-bold">Simple, Transparent Pricing</h1>
          <p className="text-[#94A3B8]">Start free and upgrade as your API surface grows.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl p-7 border space-y-5 ${
                plan.highlight
                  ? "bg-[#101820] border-[#00F5A0]/60 shadow-[0_0_40px_-15px_rgba(0,245,160,0.3)]"
                  : "bg-[#101820]/70 border-[#243442]"
              }`}
            >
              <div>
                <h2 className="text-lg font-semibold">{plan.name}</h2>
                <p className="text-xs text-[#94A3B8] mt-1">{plan.desc}</p>
              </div>
              <div className="text-3xl font-bold font-mono">
                {plan.price}
                {plan.price !== "Custom" && <span className="text-sm font-normal text-[#94A3B8]">/mo</span>}
              </div>
              <ul className="space-y-2.5 text-sm text-[#94A3B8]">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#00F5A0]" /> {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className={`block text-center py-2.5 rounded-lg text-sm font-semibold transition ${
                  plan.highlight
                    ? "bg-[#00F5A0] text-[#080D12] hover:bg-[#00F5A0]/90"
                    : "border border-[#243442] text-[#F1F5F9] hover:bg-[#16212B]"
                }`}
              >
                Choose {plan.name}
              </Link>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
