"use client";

import { useState } from "react";
import Link from "next/link";
import { Shield, Loader2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      setMessage(json.data?.message || "If an account exists for that email, a reset link has been sent.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#080D12] cyber-grid flex items-center justify-center p-6">
      <div className="glass-panel rounded-2xl p-8 w-full max-w-md space-y-5">
        <div className="text-center space-y-2">
          <Shield className="w-6 h-6 text-[#00F5A0] mx-auto" />
          <h1 className="text-xl font-semibold">Reset your password</h1>
          <p className="text-xs text-[#94A3B8]">Enter your account email to receive a reset link.</p>
        </div>

        {message && (
          <div className="rounded-lg border border-[#00F5A0]/40 bg-[#00F5A0]/10 px-4 py-2.5 text-xs text-[#00F5A0]">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#080D12] border border-[#243442] text-sm focus:outline-none focus:border-[#00F5A0]"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-[#00F5A0] text-[#080D12] font-semibold text-sm hover:bg-[#00F5A0]/90 inline-flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Send Reset Link
          </button>
        </form>

        <p className="text-center text-xs text-[#94A3B8]">
          <Link href="/login" className="text-[#00C2FF] hover:underline">Back to Sign In</Link>
        </p>
      </div>
    </div>
  );
}
