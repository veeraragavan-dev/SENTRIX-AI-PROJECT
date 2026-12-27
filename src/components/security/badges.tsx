import { cn } from "@/lib/utils";

const SEVERITY_STYLES: Record<string, string> = {
  CRITICAL: "bg-[#57120F] text-[#F5F0E6] border-[#57120F]",
  HIGH: "bg-[#642016]/15 text-[#642016] border-[#642016]/40",
  MEDIUM: "bg-[#D8CDB5]/60 text-[#2A1710] border-[#D8CDB5]",
  LOW: "bg-[#F5F0E6] text-[#766B60] border-[#D8CDB5]",
  INFO: "bg-[#F5F0E6] text-[#2A1710] border-[#D8CDB5]",
};

export function SeverityBadge({ severity, className }: { severity: string; className?: string }) {
  const key = severity.toUpperCase();
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
        SEVERITY_STYLES[key] ?? SEVERITY_STYLES.INFO,
        className
      )}
    >
      {key}
    </span>
  );
}

const STATUS_STYLES: Record<string, string> = {
  COMPLETED: "bg-[#57120F]/10 text-[#57120F] border-[#57120F]/30",
  VERIFIED: "bg-[#57120F]/10 text-[#57120F] border-[#57120F]/30",
  RUNNING: "bg-[#642016]/10 text-[#642016] border-[#642016]/30",
  QUEUED: "bg-[#F5F0E6] text-[#766B60] border-[#D8CDB5]",
  PENDING: "bg-[#D8CDB5]/50 text-[#2A1710] border-[#D8CDB5]",
  FAILED: "bg-[#57120F] text-[#F5F0E6] border-[#57120F]",
  CANCELLED: "bg-[#F5F0E6] text-[#766B60] border-[#D8CDB5]",
  OPEN: "bg-[#642016]/15 text-[#642016] border-[#642016]/30",
  RESOLVED: "bg-[#F5F0E6] text-[#2A1710] border-[#D8CDB5]",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const key = status.toUpperCase();
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
        STATUS_STYLES[key] ?? STATUS_STYLES.QUEUED,
        className
      )}
    >
      {key.replace(/_/g, " ")}
    </span>
  );
}
