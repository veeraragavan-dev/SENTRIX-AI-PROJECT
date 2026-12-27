"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shield, Loader2, Eye, EyeOff } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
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
    <div className="min-h-screen bg-[#F5F0E6] text-[#2A1710] flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-3xl border border-[#D8CDB5] bg-[#FFFEFC] p-8 sm:p-10 space-y-5 shadow-[0_12px_40px_-20px_rgba(42,23,16,0.18)]">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5 font-semibold text-lg tracking-tight text-[#2A1710]">
            <div className="w-9 h-9 rounded-xl bg-[#57120F] flex items-center justify-center text-[#F5F0E6]">
              <Shield className="w-5 h-5" />
            </div>
            <span>
              SENTRIX <span className="text-[#57120F]">AI</span>
            </span>
          </Link>
          <h1 className="text-2xl font-semibold text-[#2A1710]">Create your account</h1>
          <p className="text-xs text-[#766B60]">Start securing your authorized APIs in minutes</p>
        </div>

        {error && (
          <div className="rounded-xl border border-[#57120F]/30 bg-[#57120F]/8 px-4 py-2.5 text-xs text-[#57120F]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1">
            <label className="text-xs font-medium text-[#2A1710]">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Maya Lin"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFC] border border-[#D8CDB5] text-sm text-[#2A1710] placeholder-[#918579] focus:outline-none focus:border-[#57120F] transition"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#2A1710]">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFC] border border-[#D8CDB5] text-sm text-[#2A1710] placeholder-[#918579] focus:outline-none focus:border-[#57120F] transition"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#2A1710]">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 chars, upper, lower, number"
                className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-[#FFFEFC] border border-[#D8CDB5] text-sm text-[#2A1710] placeholder-[#918579] focus:outline-none focus:border-[#57120F] transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#766B60] hover:text-[#57120F]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#2A1710]">Confirm Password</label>
            <div className="relative">
              <input
                type={showConfirm ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-[#FFFEFC] border border-[#D8CDB5] text-sm text-[#2A1710] placeholder-[#918579] focus:outline-none focus:border-[#57120F] transition"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#766B60] hover:text-[#57120F]"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <label className="flex items-start gap-2 text-xs text-[#766B60] cursor-pointer pt-1">
            <input
              type="checkbox"
              required
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="accent-[#57120F] mt-0.5"
            />
            I agree to use SENTRIX AI only against APIs I own or am explicitly authorized to test.
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-full bg-[#57120F] text-[#F5F0E6] font-medium text-sm hover:bg-[#642016] disabled:opacity-50 inline-flex items-center justify-center gap-2 transition"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="text-center text-xs text-[#766B60]">
          Already have an account?{" "}
          <Link href="/login" className="text-[#57120F] hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
