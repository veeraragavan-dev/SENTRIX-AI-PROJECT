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
    <div className="min-h-screen bg-[#F5F0E6] text-[#2A1710] flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-3xl border border-[#D8CDB5] bg-[#FFFEFC] p-8 space-y-5 shadow-[0_12px_40px_-20px_rgba(42,23,16,0.18)]">
        <div className="text-center space-y-2">
          <div className="w-9 h-9 rounded-xl bg-[#57120F] flex items-center justify-center text-[#F5F0E6] mx-auto">
            <Shield className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-semibold">Reset your password</h1>
          <p className="text-xs text-[#766B60]">Enter your account email to receive a reset link.</p>
        </div>

        {message && (
          <div className="rounded-xl border border-[#D8CDB5] bg-[#F5F0E6] px-4 py-2.5 text-xs text-[#2A1710]">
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
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFC] border border-[#D8CDB5] text-sm text-[#2A1710] placeholder-[#918579] focus:outline-none focus:border-[#57120F]"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-full bg-[#57120F] text-[#F5F0E6] font-medium text-sm hover:bg-[#642016] inline-flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Send Reset Link
          </button>
        </form>

        <p className="text-center text-xs text-[#766B60]">
          <Link href="/login" className="text-[#57120F] hover:underline font-medium">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
