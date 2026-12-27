export type ApiResponse<T> =
  | { success: true; data: T; meta?: Record<string, unknown> }
  | { success: false; error: { code: string; message: string; details?: unknown } };

export interface ScanLogEntry {
  timestamp: string;
  level: "info" | "warn" | "error";
  message: string;
  module?: string;
}

export interface ScanCheckResult {
  moduleName: string;
  checkName: string;
  status: "PASS" | "FAIL" | "WARN" | "NOT_TESTED";
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "INFO";
  confidence: "HIGH" | "MEDIUM" | "LOW";
  evidence: string;
  endpoint: string;
  description: string;
  remediation: string;
  owaspCategory: string;
  impact: string;
}

export const SCAN_MODULES = [
  { id: "openapi_discovery", label: "OpenAPI Discovery", description: "Parse authorized OpenAPI 3.x / Swagger specs" },
  { id: "security_headers", label: "Security Headers", description: "Check HSTS, CSP, X-Frame-Options, XCTO" },
  { id: "tls_config", label: "TLS Configuration", description: "Verify HTTPS enforcement and redirect behavior" },
  { id: "http_methods", label: "HTTP Methods", description: "Detect risky methods like TRACE or unsafe OPTIONS" },
  { id: "auth_config", label: "Authentication Config", description: "Verify 401/403 enforcement indicators" },
  { id: "cors_config", label: "CORS Configuration", description: "Detect wildcard or reflected Origin headers" },
  { id: "info_disclosure", label: "Information Disclosure", description: "Inspect Server / X-Powered-By leakage" },
  { id: "rate_limit", label: "Rate Limit Indicators", description: "Check standard RateLimit-* / Retry-After headers" },
  { id: "error_leakage", label: "Error Message Leakage", description: "Detect stack traces or verbose errors on invalid routes" },
] as const;
