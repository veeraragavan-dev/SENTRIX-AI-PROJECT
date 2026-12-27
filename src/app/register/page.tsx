"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shield, Loader2 } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, confirmPassword, acceptTerms }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error?.message || "Registration failed.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#080D12] cyber-grid flex items-center justify-center p-6">
      <div className="glass-panel rounded-2xl p-8 w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-lg">
            <Shield className="w-6 h-6 text-[#00F5A0]" />
            <span>SENTRIX <span className="text-[#00F5A0]">AI</span></span>
          </Link>
          <h1 className="text-xl font-semibold">Create your account</h1>
          <p className="text-xs text-[#94A3B8]">Start securing your authorized APIs in minutes</p>
        </div>

        {error && (
          <div className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-2.5 text-xs text-[#EF4444]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-[#94A3B8]">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Maya Lin"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#080D12] border border-[#243442] text-sm focus:outline-none focus:border-[#00F5A0]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-[#94A3B8]">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#080D12] border border-[#243442] text-sm focus:outline-none focus:border-[#00F5A0]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-[#94A3B8]">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 8 chars, upper, lower, number"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#080D12] border border-[#243442] text-sm focus:outline-none focus:border-[#00F5A0]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-[#94A3B8]">Confirm Password</label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat password"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#080D12] border border-[#243442] text-sm focus:outline-none focus:border-[#00F5A0]"
            />
          </div>
          <label className="flex items-start gap-2 text-xs text-[#94A3B8] cursor-pointer">
            <input
              type="checkbox"
              required
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="accent-[#00F5A0] mt-0.5"
            />
            I agree to use SENTRIX AI only against APIs I own or am explicitly authorized to test.
          </label>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-[#00F5A0] text-[#080D12] font-semibold text-sm hover:bg-[#00F5A0]/90 disabled:opacity-50 inline-flex items-center justify-center gap-2 transition"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Create Account
          </button>
        </form>

        <p className="text-center text-xs text-[#94A3B8]">
          Already have an account?{" "}
          <Link href="/login" className="text-[#00F5A0] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
