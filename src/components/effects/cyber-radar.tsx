"use client";

export function CyberRadar({ status = "ACTIVE" }: { status?: string }) {
  return (
    <div className="relative w-32 h-32 mx-auto select-none">
      {/* Outer concentric rings */}
      <div className="absolute inset-0 rounded-full border border-[#00FFA3]/30" />
      <div className="absolute inset-3 rounded-full border border-[#00FFA3]/20" />
      <div className="absolute inset-7 rounded-full border border-[#00D9FF]/20" />

      {/* Crosshair */}
      <div className="absolute top-1/2 left-0 right-0 h-px bg-[#00FFA3]/15 -translate-y-1/2" />
      <div className="absolute left-1/2 top-0 bottom-0 w-px bg-[#00FFA3]/15 -translate-x-1/2" />

      {/* Rotating sweep */}
      <div
        className="absolute inset-0 rounded-full animate-radar-sweep"
        style={{
          background:
            "conic-gradient(from 0deg, rgba(0,255,163,0.32) 0deg, rgba(0,217,255,0.08) 45deg, transparent 70deg)",
        }}
      />

      {/* Detected blips */}
      <span className="absolute top-6 right-8 w-1.5 h-1.5 rounded-full bg-[#00FFA3] shadow-[0_0_8px_#00FFA3] animate-scan-pulse" />
      <span className="absolute bottom-8 left-7 w-1.5 h-1.5 rounded-full bg-[#00D9FF] shadow-[0_0_8px_#00D9FF] animate-scan-pulse" />

      {/* Center core */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-2.5 h-2.5 rounded-full bg-[#00FFA3] shadow-[0_0_12px_#00FFA3]" />
      </div>

      <div className="sr-only">{status}</div>
    </div>
  );
}
