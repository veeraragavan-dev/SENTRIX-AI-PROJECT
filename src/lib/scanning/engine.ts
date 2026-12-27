import { validateSafeTargetUrl } from "@/lib/security/ssrf";
import type { ScanCheckResult, ScanLogEntry } from "@/types";

export interface RunScanOptions {
  baseUrl: string;
  allowedModules: string[];
  rateLimitRps: number;
  maxDurationSec: number;
  onProgress?: (progress: number, currentModule: string, log: ScanLogEntry) => Promise<void>;
}

export interface RunScanOutput {
  results: ScanCheckResult[];
  logs: ScanLogEntry[];
  testedModules: string[];
  untestedModules: string[];
}

function makeLog(level: ScanLogEntry["level"], message: string, module?: string): ScanLogEntry {
  return { timestamp: new Date().toISOString(), level, message, module };
}

async function safeFetch(url: string, init?: RequestInit, timeoutMs = 6000): Promise<Response | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...init,
      redirect: "manual",
      signal: controller.signal,
      headers: {
        "User-Agent": "SentrixAI-Authorized-Scanner/1.0 (non-destructive)",
        ...(init?.headers ?? {}),
      },
    });
    return res;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function runSafeApiScan(options: RunScanOptions): Promise<RunScanOutput> {
  const logs: ScanLogEntry[] = [];
  const results: ScanCheckResult[] = [];
  const testedModules: string[] = [];
  const untestedModules: string[] = [];

  const validation = await validateSafeTargetUrl(options.baseUrl);
  if (!validation.valid || !validation.normalizedUrl) {
    const msg = `Target rejected by SSRF guardrail: ${validation.reason}`;
    logs.push(makeLog("error", msg));
    throw new Error(msg);
  }

  const baseUrl = validation.normalizedUrl;
  const minDelayMs = Math.max(100, Math.floor(1000 / Math.max(1, options.rateLimitRps)));
  const deadline = Date.now() + Math.min(options.maxDurationSec, 120) * 1000;

  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const total = Math.max(1, options.allowedModules.length);

  let baseResponse: Response | null = null;
  if (
    options.allowedModules.some((m) =>
      ["security_headers", "cors_config", "info_disclosure", "rate_limit", "tls_config"].includes(m)
    )
  ) {
    baseResponse = await safeFetch(baseUrl, { method: "GET" });
    logs.push(
      makeLog(
        baseResponse ? "info" : "warn",
        baseResponse
          ? `Baseline GET ${baseUrl} responded with HTTP ${baseResponse.status}`
          : `Baseline GET ${baseUrl} did not respond within timeout.`
      )
    );
  }

  for (let i = 0; i < options.allowedModules.length; i++) {
    const mod = options.allowedModules[i];
    if (Date.now() > deadline) {
      untestedModules.push(...options.allowedModules.slice(i));
      logs.push(makeLog("warn", "Scan duration budget reached; remaining modules marked as NOT_TESTED."));
      break;
    }

    const progress = Math.round(((i + 1) / total) * 90);
    const log = makeLog("info", `Running safe module: ${mod}`, mod);
    logs.push(log);
    if (options.onProgress) {
      await options.onProgress(progress, mod, log);
    }

    if (mod === "tls_config") {
      testedModules.push(mod);
      if (baseUrl.startsWith("https://")) {
        results.push({
          moduleName: mod,
          checkName: "HTTPS Transport Enforcement",
          status: "PASS",
          severity: "INFO",
          confidence: "HIGH",
          endpoint: baseUrl,
          evidence: "Target URL uses HTTPS scheme.",
          description: "The configured base URL enforces encrypted transport via HTTPS.",
          impact: "Reduces risk of eavesdropping and man-in-the-middle interception.",
          remediation: "Continue enforcing TLS 1.2+ and disable legacy protocols.",
          owaspCategory: "API8:2023 Security Misconfiguration",
        });
      } else {
        results.push({
          moduleName: mod,
          checkName: "HTTPS Transport Enforcement",
          status: "FAIL",
          severity: "HIGH",
          confidence: "HIGH",
          endpoint: baseUrl,
          evidence: "Target URL uses plaintext HTTP scheme.",
          description: "API endpoint is configured over unencrypted HTTP.",
          impact: "Credentials, tokens, and API payloads could be intercepted in transit.",
          remediation: "Serve all API traffic exclusively over HTTPS with TLS 1.2 or higher.",
          owaspCategory: "API8:2023 Security Misconfiguration",
        });
      }
    } else if (mod === "security_headers") {
      if (!baseResponse) {
        untestedModules.push(mod);
        results.push({
          moduleName: mod,
          checkName: "Security Headers",
          status: "NOT_TESTED",
          severity: "INFO",
          confidence: "LOW",
          endpoint: baseUrl,
          evidence: "Baseline request did not return a response.",
          description: "Security headers could not be evaluated because the target was unreachable.",
          impact: "Unknown security header posture.",
          remediation: "Verify target availability and re-run the scan.",
          owaspCategory: "API8:2023 Security Misconfiguration",
        });
      } else {
        testedModules.push(mod);
        const hsts = baseResponse.headers.get("strict-transport-security");
        const xcto = baseResponse.headers.get("x-content-type-options");
        const xfo = baseResponse.headers.get("x-frame-options");

        if (!hsts && baseUrl.startsWith("https://")) {
          results.push({
            moduleName: mod,
            checkName: "Strict-Transport-Security Header",
            status: "FAIL",
            severity: "MEDIUM",
            confidence: "HIGH",
            endpoint: `GET ${baseUrl}`,
            evidence: "Missing 'Strict-Transport-Security' header.",
            description: "The HTTPS response omits the HSTS header.",
            impact: "Clients may be vulnerable to protocol downgrade attacks.",
            remediation: "Add 'Strict-Transport-Security: max-age=63072000; includeSubDomains; preload'.",
            owaspCategory: "API8:2023 Security Misconfiguration",
          });
        }
        if (xcto?.toLowerCase() !== "nosniff") {
          results.push({
            moduleName: mod,
            checkName: "X-Content-Type-Options Header",
            status: "FAIL",
            severity: "LOW",
            confidence: "HIGH",
            endpoint: `GET ${baseUrl}`,
            evidence: `Header value: ${xcto ?? "missing"}`,
            description: "Response does not enforce MIME-type sniffing protection.",
            impact: "Browsers may misinterpret response content types.",
            remediation: "Set 'X-Content-Type-Options: nosniff' on all API responses.",
            owaspCategory: "API8:2023 Security Misconfiguration",
          });
        }
        if (!xfo) {
          results.push({
            moduleName: mod,
            checkName: "X-Frame-Options Header",
            status: "WARN",
            severity: "LOW",
            confidence: "MEDIUM",
            endpoint: `GET ${baseUrl}`,
            evidence: "Missing 'X-Frame-Options' header.",
            description: "Response does not explicitly forbid framing.",
            impact: "Relevant primarily if endpoints render HTML alongside API content.",
            remediation: "Set 'X-Frame-Options: DENY' or a strict CSP frame-ancestors directive.",
            owaspCategory: "API8:2023 Security Misconfiguration",
          });
        }
      }
    } else if (mod === "cors_config") {
      if (!baseResponse) {
        untestedModules.push(mod);
      } else {
        testedModules.push(mod);
        const acao = baseResponse.headers.get("access-control-allow-origin");
        if (acao === "*") {
          results.push({
            moduleName: mod,
            checkName: "Wildcard CORS Origin",
            status: "FAIL",
            severity: "MEDIUM",
            confidence: "HIGH",
            endpoint: `GET ${baseUrl}`,
            evidence: "Access-Control-Allow-Origin: *",
            description: "The API responds with a wildcard CORS policy allowing any origin.",
            impact: "Any website may read responses if sensitive data is returned without credentials.",
            remediation: "Configure an explicit allowlist of trusted origins.",
            owaspCategory: "API8:2023 Security Misconfiguration",
          });
        }
      }
    } else if (mod === "info_disclosure") {
      if (!baseResponse) {
        untestedModules.push(mod);
      } else {
        testedModules.push(mod);
        const server = baseResponse.headers.get("server");
        const poweredBy = baseResponse.headers.get("x-powered-by");
        if (poweredBy) {
          results.push({
            moduleName: mod,
            checkName: "X-Powered-By Header Disclosure",
            status: "FAIL",
            severity: "LOW",
            confidence: "HIGH",
            endpoint: `GET ${baseUrl}`,
            evidence: `X-Powered-By: ${poweredBy}`,
            description: "The API reveals backend framework metadata in response headers.",
            impact: "Assists attackers with passive technology fingerprinting.",
            remediation: "Disable or strip the 'X-Powered-By' header at the framework or proxy layer.",
            owaspCategory: "API8:2023 Security Misconfiguration",
          });
        }
        if (server && /\d+\.\d+/.test(server)) {
          results.push({
            moduleName: mod,
            checkName: "Server Version Disclosure",
            status: "WARN",
            severity: "LOW",
            confidence: "MEDIUM",
            endpoint: `GET ${baseUrl}`,
            evidence: `Server: ${server}`,
            description: "The Server header exposes a specific version number.",
            impact: "Makes it easier to identify outdated server software.",
            remediation: "Suppress version numbers in the Server response header.",
            owaspCategory: "API8:2023 Security Misconfiguration",
          });
        }
      }
    } else if (mod === "rate_limit") {
      if (!baseResponse) {
        untestedModules.push(mod);
      } else {
        testedModules.push(mod);
        const hasRl =
          baseResponse.headers.has("x-ratelimit-limit") ||
          baseResponse.headers.has("ratelimit-limit") ||
          baseResponse.headers.has("retry-after");
        if (!hasRl) {
          results.push({
            moduleName: mod,
            checkName: "Rate Limiting Headers",
            status: "WARN",
            severity: "LOW",
            confidence: "MEDIUM",
            endpoint: `GET ${baseUrl}`,
            evidence: "No RateLimit-*, X-RateLimit-*, or Retry-After headers observed.",
            description: "Standard rate-limiting headers were absent from the baseline response.",
            impact: "Endpoints may lack visible throttling controls against automated abuse.",
            remediation: "Enforce server-side rate limiting and publish standard RateLimit-* headers.",
            owaspCategory: "API4:2023 Unrestricted Resource Consumption",
          });
        }
      }
    } else if (mod === "http_methods") {
      const res = await safeFetch(baseUrl, { method: "OPTIONS" });
      if (!res) {
        untestedModules.push(mod);
      } else {
        testedModules.push(mod);
        const allow = res.headers.get("allow") || res.headers.get("access-control-allow-methods") || "";
        if (/\bTRACE\b/i.test(allow)) {
          results.push({
            moduleName: mod,
            checkName: "TRACE Method Enabled",
            status: "FAIL",
            severity: "MEDIUM",
            confidence: "HIGH",
            endpoint: `OPTIONS ${baseUrl}`,
            evidence: `Allow header: ${allow}`,
            description: "The HTTP TRACE method appears to be enabled.",
            impact: "Can facilitate Cross-Site Tracing or unintended header reflection.",
            remediation: "Disable HTTP TRACE at the web server or API gateway.",
            owaspCategory: "API8:2023 Security Misconfiguration",
          });
        }
      }
    } else {
      // Modules requiring explicit credentials/OpenAPI/test identities are clearly marked NOT_TESTED if unconfigured
      untestedModules.push(mod);
      results.push({
        moduleName: mod,
        checkName: `${mod} assessment`,
        status: "NOT_TESTED",
        severity: "INFO",
        confidence: "LOW",
        endpoint: baseUrl,
        evidence: "Requires configured OpenAPI document or non-destructive test identity.",
        description: `Module '${mod}' was not executed without explicit scope credentials.`,
        impact: "Coverage gap — do not assume this control is secure.",
        remediation: "Upload an OpenAPI spec or configure scoped test identities to enable this check.",
        owaspCategory: "OWASP API Security Top 10",
      });
    }

    await sleep(minDelayMs);
  }

  return { results, logs, testedModules, untestedModules };
}
