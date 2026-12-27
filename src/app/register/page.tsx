"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shield, Loader2, User, Mail, Lock, Eye, EyeOff, ArrowRight, UserPlus } from "lucide-react";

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
    <div
      className="relative min-h-screen w-full flex items-center justify-center p-6 overflow-hidden bg-[#070B10]"
      style={{
        backgroundImage: "url('/images/sentrix-register-bg.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="absolute inset-0 bg-[#070B10]/55 pointer-events-none" />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#00FFA3]/35 bg-[#070B10]/85 backdrop-blur-xl p-8 space-y-5 shadow-[0_0_50px_-15px_rgba(0,255,163,0.35)]">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-lg tracking-wider">
            <div className="w-8 h-8 rounded-lg bg-[#00FFA3]/15 border border-[#00FFA3]/40 flex items-center justify-center text-[#00FFA3]">
              <Shield className="w-4 h-4" />
            </div>
            <span>
              SENTRIX <span className="text-[#00FFA3]">AI</span>
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-[#F1F5F9]">Create your account</h1>
          <p className="text-xs text-[#94A3B8]">Start securing your authorized APIs in minutes</p>
        </div>

        {error && (
          <div className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-2.5 text-xs text-[#EF4444]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1">
            <label className="text-xs font-medium text-[#F1F5F9]">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-[#00FFA3] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Maya Lin"
                className="w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-[#0C121A]/90 border border-[#1E2D3D] text-sm text-[#F1F5F9] placeholder-[#64748B] focus:outline-none focus:border-[#00FFA3] transition"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#F1F5F9]">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#00FFA3] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-[#0C121A]/90 border border-[#1E2D3D] text-sm text-[#F1F5F9] placeholder-[#64748B] focus:outline-none focus:border-[#00FFA3] transition"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#F1F5F9]">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#00FFA3] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 chars, upper, lower, number"
                className="w-full pl-9 pr-10 py-2.5 rounded-lg bg-[#0C121A]/90 border border-[#1E2D3D] text-sm text-[#F1F5F9] placeholder-[#64748B] focus:outline-none focus:border-[#00FFA3] transition"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#00FFA3]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#F1F5F9]">Confirm Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#00FFA3] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showConfirm ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full pl-9 pr-10 py-2.5 rounded-lg bg-[#0C121A]/90 border border-[#1E2D3D] text-sm text-[#F1F5F9] placeholder-[#64748B] focus:outline-none focus:border-[#00FFA3] transition"
              />
              <button
                type="button"
                aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#00FFA3]"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <label className="flex items-start gap-2 text-xs text-[#94A3B8] cursor-pointer pt-1">
            <input
              type="checkbox"
              required
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="accent-[#00FFA3] mt-0.5"
            />
            I agree to use SENTRIX AI only against APIs I own or am explicitly authorized to test.
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-[#00FFA3] text-[#070B10] font-semibold text-sm hover:bg-[#00FFA3]/90 shadow-[0_0_24px_-6px_rgba(0,255,163,0.65)] disabled:opacity-50 inline-flex items-center justify-center gap-2 transition"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
            {loading ? "Creating Account..." : "Create Account"}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <p className="text-center text-xs text-[#94A3B8]">
          Already have an account?{" "}
          <Link href="/login" className="text-[#00FFA3] hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
