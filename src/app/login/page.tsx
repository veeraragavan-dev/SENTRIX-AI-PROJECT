"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shield, Eye, EyeOff, Loader2, Lock } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error?.message || "Invalid email or password.");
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
      <div className="w-full max-w-md rounded-3xl border border-[#D8CDB5] bg-[#FFFEFC] p-8 sm:p-10 space-y-6 shadow-[0_12px_40px_-20px_rgba(42,23,16,0.18)]">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5 font-semibold text-lg tracking-tight text-[#2A1710]">
            <div className="w-9 h-9 rounded-xl bg-[#57120F] flex items-center justify-center text-[#F5F0E6]">
              <Shield className="w-5 h-5" />
            </div>
            <span>
              SENTRIX <span className="text-[#57120F]">AI</span>
            </span>
          </Link>
          <h1 className="text-2xl font-semibold text-[#2A1710]">Welcome back</h1>
          <p className="text-xs text-[#766B60]">Sign in to your authorized security console</p>
        </div>

        {error && (
          <div className="rounded-xl border border-[#57120F]/30 bg-[#57120F]/8 px-4 py-2.5 text-xs text-[#57120F]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#2A1710]">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="analyst@company.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFC] border border-[#D8CDB5] text-sm text-[#2A1710] placeholder-[#918579] focus:outline-none focus:border-[#57120F] transition"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#2A1710]">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-[#FFFEFC] border border-[#D8CDB5] text-sm text-[#2A1710] placeholder-[#918579] focus:outline-none focus:border-[#57120F] transition"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#766B60] hover:text-[#57120F]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 text-[#766B60] cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="accent-[#57120F]"
              />
              Remember me
            </label>
            <Link href="/forgot-password" className="text-[#57120F] hover:underline font-medium">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-full bg-[#57120F] text-[#F5F0E6] font-medium text-sm hover:bg-[#642016] disabled:opacity-50 inline-flex items-center justify-center gap-2 transition"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="text-center text-xs text-[#766B60]">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-[#57120F] hover:underline font-medium">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
