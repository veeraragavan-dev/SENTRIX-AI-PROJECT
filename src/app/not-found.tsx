import Link from "next/link";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#080D12] cyber-grid flex items-center justify-center p-6">
      <div className="glass-panel rounded-2xl p-10 max-w-md w-full text-center space-y-5">
        <div className="mx-auto w-14 h-14 rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/30 flex items-center justify-center text-[#EF4444]">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <div className="font-mono text-sm tracking-widest text-[#00F5A0]">ERROR 404</div>
        <h1 className="text-2xl font-bold text-[#F1F5F9]">Endpoint Not Found</h1>
        <p className="text-sm text-[#94A3B8]">
          The requested route does not exist or may have been moved. Verify the URL or return to the console.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#00F5A0] text-[#080D12] font-semibold text-sm hover:bg-[#00F5A0]/90 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Home
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#243442] text-[#F1F5F9] text-sm hover:bg-[#16212B] transition"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
