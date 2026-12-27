import { cn } from "@/lib/utils";

const SEVERITY_STYLES: Record<string, string> = {
  CRITICAL: "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30",
  HIGH: "bg-[#F97316]/15 text-[#F97316] border-[#F97316]/30",
  MEDIUM: "bg-[#EAB308]/15 text-[#EAB308] border-[#EAB308]/30",
  LOW: "bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30",
  INFO: "bg-[#00C2FF]/15 text-[#00C2FF] border-[#00C2FF]/30",
};

export function SeverityBadge({ severity, className }: { severity: string; className?: string }) {
  const key = severity.toUpperCase();
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold border",
        SEVERITY_STYLES[key] ?? SEVERITY_STYLES.INFO,
        className
      )}
    >
      {key}
    </span>
  );
}

const STATUS_STYLES: Record<string, string> = {
  COMPLETED: "bg-[#00F5A0]/15 text-[#00F5A0] border-[#00F5A0]/30",
  VERIFIED: "bg-[#00F5A0]/15 text-[#00F5A0] border-[#00F5A0]/30",
  RUNNING: "bg-[#00C2FF]/15 text-[#00C2FF] border-[#00C2FF]/30",
  QUEUED: "bg-[#94A3B8]/15 text-[#94A3B8] border-[#94A3B8]/30",
  PENDING: "bg-[#EAB308]/15 text-[#EAB308] border-[#EAB308]/30",
  FAILED: "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30",
  CANCELLED: "bg-[#94A3B8]/15 text-[#94A3B8] border-[#94A3B8]/30",
  OPEN: "bg-[#F97316]/15 text-[#F97316] border-[#F97316]/30",
  RESOLVED: "bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const key = status.toUpperCase();
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono font-medium border",
        STATUS_STYLES[key] ?? STATUS_STYLES.QUEUED,
        className
      )}
    >
      {key.replace(/_/g, " ")}
    </span>
  );
}
