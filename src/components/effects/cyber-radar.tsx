"use client";

export function CyberRadar({ status = "ONLINE" }: { status?: string }) {
  return (
    <div className="relative w-32 h-32 mx-auto select-none">
      <div className="absolute inset-0 rounded-full border border-[#4A0D0D]/35" />
      <div className="absolute inset-4 rounded-full border border-[#641B16]/25" />
      <div className="absolute inset-8 rounded-full border border-[#D8C9AD]/80" />
      <div className="absolute top-1/2 left-0 right-0 h-px bg-[#4A0D0D]/15 -translate-y-1/2" />
      <div className="absolute left-1/2 top-0 bottom-0 w-px bg-[#4A0D0D]/15 -translate-x-1/2" />
      <div
        className="absolute inset-0 rounded-full animate-radar-sweep"
        style={{
          background:
            "conic-gradient(from 0deg, rgba(74,13,13,0.32) 0deg, rgba(100,27,22,0.08) 45deg, transparent 70deg)",
        }}
      />
      <span className="absolute top-6 right-8 w-2 h-2 rounded-full bg-[#4A0D0D] animate-scan-pulse" />
      <span className="absolute bottom-8 left-7 w-1.5 h-1.5 rounded-full bg-[#641B16] animate-scan-pulse" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-2.5 h-2.5 rounded-full bg-[#4A0D0D]" />
      </div>
      <div className="sr-only">{status}</div>
    </div>
  );
}
