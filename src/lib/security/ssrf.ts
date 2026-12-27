import dns from "dns/promises";
import net from "net";

const ALLOWED_PORTS = new Set(["80", "443", "8080", "8443", ""]);

function isPrivateOrReservedIPv4(ip: string): boolean {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((p) => Number.isNaN(p) || p < 0 || p > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8 RFC1918
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 RFC1918
  if (a === 192 && b === 168) return true; // 192.168.0.0/16 RFC1918
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  if (a >= 224) return true; // multicast/reserved
  return false;
}

function isPrivateOrReservedIPv6(ip: string): boolean {
  const normalized = ip.toLowerCase();
  if (normalized === "::1" || normalized === "::") return true;
  if (normalized.startsWith("fc") || normalized.startsWith("fd")) return true; // ULA
  if (normalized.startsWith("fe80")) return true; // link-local
  if (normalized.startsWith("::ffff:")) {
    return isPrivateOrReservedIPv4(normalized.replace("::ffff:", ""));
  }
  return false;
}

export function isBlockedIp(ip: string): boolean {
  const version = net.isIP(ip);
  if (version === 4) return isPrivateOrReservedIPv4(ip);
  if (version === 6) return isPrivateOrReservedIPv6(ip);
  return true;
}

export interface TargetUrlValidationResult {
  valid: boolean;
  normalizedUrl?: string;
  hostname?: string;
  reason?: string;
}

export async function validateSafeTargetUrl(
  rawUrl: string,
  options?: { allowLocal?: boolean; skipDns?: boolean }
): Promise<TargetUrlValidationResult> {
  const allowLocal =
    options?.allowLocal ?? process.env.SCANNER_ALLOW_LOCAL_TARGETS === "true";

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { valid: false, reason: "Invalid URL format." };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { valid: false, reason: "Only http:// and https:// protocols are permitted." };
  }

  if (parsed.username || parsed.password) {
    return { valid: false, reason: "URLs with embedded credentials are not permitted." };
  }

  if (!ALLOWED_PORTS.has(parsed.port)) {
    return { valid: false, reason: `Port '${parsed.port}' is not permitted by scanner policy.` };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (!allowLocal) {
    if (
      hostname === "localhost" ||
      hostname.endsWith(".localhost") ||
      hostname.endsWith(".local") ||
      hostname === "metadata.google.internal"
    ) {
      return { valid: false, reason: "Loopback and internal hostnames are blocked (SSRF protection)." };
    }

    if (net.isIP(hostname) && isBlockedIp(hostname)) {
      return { valid: false, reason: "Private, loopback, link-local, or reserved IP addresses are blocked." };
    }

    if (!options?.skipDns) {
      try {
        const records = await dns.lookup(hostname, { all: true });
        if (!records.length) {
          return { valid: false, reason: "Unable to resolve target hostname." };
        }
        for (const rec of records) {
          if (isBlockedIp(rec.address)) {
            return {
              valid: false,
              reason: `Hostname resolves to a blocked address (${rec.address}).`,
            };
          }
        }
      } catch {
        return { valid: false, reason: "DNS resolution failed for target hostname." };
      }
    }
  }

  const normalizedUrl = `${parsed.protocol}//${parsed.host}${parsed.pathname.replace(/\/+$/, "")}`;
  return { valid: true, normalizedUrl, hostname };
}
