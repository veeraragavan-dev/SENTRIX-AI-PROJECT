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
    <div
      className="relative min-h-screen w-full flex items-center justify-center lg:justify-end p-6 lg:pr-20 overflow-hidden bg-[#070B10]"
      style={{
        backgroundImage: "url('/images/sentrix-login-bg.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Responsive dark overlay: stronger on mobile for readability, subtle gradient on desktop to keep hooded hacker visible on left */}
      <div className="absolute inset-0 bg-[#070B10]/70 lg:bg-gradient-to-r lg:from-transparent lg:via-[#070B10]/35 lg:to-[#070B10]/85 pointer-events-none" />

      {/* Subtle ambient glow accents */}
      <div className="absolute top-1/4 right-1/4 w-72 h-72 rounded-full bg-[#00FFA3]/10 blur-3xl pointer-events-none animate-scan-pulse" />
      <div className="absolute bottom-1/4 right-10 w-64 h-64 rounded-full bg-[#00D9FF]/10 blur-3xl pointer-events-none animate-scan-pulse" />

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#00FFA3]/25 bg-[#0C121A]/85 backdrop-blur-xl p-8 space-y-6 shadow-[0_0_50px_-15px_rgba(0,255,163,0.35)]">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5 font-bold text-xl tracking-wider">
            <div className="w-10 h-10 rounded-xl bg-[#00FFA3]/15 border border-[#00FFA3]/40 flex items-center justify-center text-[#00FFA3] shadow-[0_0_20px_-4px_rgba(0,255,163,0.5)]">
              <Shield className="w-5 h-5" />
            </div>
            <span>
              SENTRIX <span className="text-[#00FFA3]">AI</span>
            </span>
          </Link>
          <h1 className="text-xl font-semibold text-[#F1F5F9]">Sign in to Command Center</h1>
          <p className="text-xs text-[#94A3B8] font-mono">
            AUTHORIZED ACCESS // NON-DESTRUCTIVE SECURITY
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-2.5 text-xs text-[#EF4444]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#94A3B8]">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="analyst@sentrix.ai"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B10]/90 border border-[#1E2D3D] text-sm text-[#F1F5F9] placeholder-[#64748B] focus:outline-none focus:border-[#00FFA3] focus:shadow-[0_0_12px_-4px_rgba(0,255,163,0.4)] transition"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#94A3B8]">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 pr-10 rounded-lg bg-[#070B10]/90 border border-[#1E2D3D] text-sm text-[#F1F5F9] placeholder-[#64748B] focus:outline-none focus:border-[#00FFA3] focus:shadow-[0_0_12px_-4px_rgba(0,255,163,0.4)] transition"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#00FFA3] transition"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 text-[#94A3B8] cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="accent-[#00FFA3]"
              />
              Remember me
            </label>
            <Link href="/forgot-password" className="text-[#00D9FF] hover:underline">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-[#00FFA3] text-[#070B10] font-semibold text-sm hover:bg-[#00FFA3]/90 shadow-[0_0_24px_-6px_rgba(0,255,163,0.6)] disabled:opacity-50 inline-flex items-center justify-center gap-2 transition"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            {loading ? "Authenticating..." : "Sign In"}
          </button>
        </form>

        <p className="text-center text-xs text-[#94A3B8]">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-[#00FFA3] hover:underline font-medium">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
