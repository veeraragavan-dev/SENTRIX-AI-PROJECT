import { PrismaClient, Role, UserStatus, AuthorizationStatus, ScanStatus, ScanProfile, Severity, Confidence, SubscriptionPlan } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  if (process.env.NODE_ENV === "production") {
    console.warn("Skipping development seed data in production environment.");
    return;
  }

  console.log("Seeding SENTRIX AI development database...");

  const adminPasswordHash = await bcrypt.hash("Admin@Sentrix2026!", 12);
  const userPasswordHash = await bcrypt.hash("Analyst@Sentrix2026!", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@sentrix.ai" },
    update: {},
    create: {
      name: "Alex Mercer",
      email: "admin@sentrix.ai",
      passwordHash: adminPasswordHash,
      emailVerified: new Date(),
      role: Role.ADMIN,
      status: UserStatus.ACTIVE,
      subscription: {
        create: { plan: SubscriptionPlan.ENTERPRISE, status: "ACTIVE" },
      },
    },
  });

  const user = await prisma.user.upsert({
    where: { email: "analyst@sentrix.ai" },
    update: {},
    create: {
      name: "Maya Lin",
      email: "analyst@sentrix.ai",
      passwordHash: userPasswordHash,
      emailVerified: new Date(),
      role: Role.USER,
      status: UserStatus.ACTIVE,
      subscription: {
        create: { plan: SubscriptionPlan.PRO, status: "ACTIVE" },
      },
    },
  });

  const target = await prisma.apiTarget.upsert({
    where: { userId_baseUrl: { userId: user.id, baseUrl: "https://api.example.com" } },
    update: {},
    create: {
      userId: user.id,
      name: "Example Public REST API",
      baseUrl: "https://api.example.com",
      description: "Development fixture target for authorized security configuration checks.",
      authorizationStatus: AuthorizationStatus.VERIFIED,
      verificationMethod: "DNS_TXT",
      verifiedAt: new Date(),
      lastHealthStatus: "HEALTHY",
      lastHealthCheckedAt: new Date(),
    },
  });

  const endpoints = [
    { path: "/v1/users", method: "GET", authenticationRequired: true, riskClassification: Severity.HIGH },
    { path: "/v1/auth/login", method: "POST", authenticationRequired: false, riskClassification: Severity.MEDIUM },
    { path: "/v1/health", method: "GET", authenticationRequired: false, riskClassification: Severity.LOW },
    { path: "/v1/orders/{id}", method: "GET", authenticationRequired: true, riskClassification: Severity.CRITICAL },
  ];

  for (const ep of endpoints) {
    await prisma.apiEndpoint.upsert({
      where: { targetId_path_method: { targetId: target.id, path: ep.path, method: ep.method } },
      update: {},
      create: { targetId: target.id, ...ep },
    });
  }

  const existingScan = await prisma.scan.findFirst({ where: { targetId: target.id, userId: user.id } });
  if (!existingScan) {
    const scan = await prisma.scan.create({
      data: {
        userId: user.id,
        targetId: target.id,
        status: ScanStatus.COMPLETED,
        scanProfile: ScanProfile.STANDARD,
        allowedModules: ["security_headers", "cors_config", "tls_config", "http_methods", "info_disclosure", "rate_limit"],
        authorizationAck: true,
        startedAt: new Date(Date.now() - 1000 * 60 * 5),
        completedAt: new Date(),
        progress: 100,
        riskScore: 68,
        summary: "Baseline non-destructive configuration scan completed with 3 findings.",
        logs: [
          { timestamp: new Date().toISOString(), level: "info", message: "Scan initialized (dev fixture)" },
          { timestamp: new Date().toISOString(), level: "info", message: "Checked security headers, CORS, TLS, and HTTP methods" },
          { timestamp: new Date().toISOString(), level: "info", message: "Scan completed cleanly." },
        ],
        modules: {
          create: [
            { moduleName: "security_headers", status: ScanStatus.COMPLETED, tested: true, resultSummary: "Missing HSTS and CSP headers" },
            { moduleName: "cors_config", status: ScanStatus.COMPLETED, tested: true, resultSummary: "Wildcard Access-Control-Allow-Origin detected" },
            { moduleName: "rate_limit", status: ScanStatus.COMPLETED, tested: true, resultSummary: "No standard RateLimit headers observed" },
          ],
        },
        findings: {
          create: [
            {
              targetId: target.id,
              title: "Missing Strict-Transport-Security Header",
              vulnerabilityType: "Security Misconfiguration",
              owaspCategory: "API8:2023 Security Misconfiguration",
              severity: Severity.MEDIUM,
              confidence: Confidence.HIGH,
              endpoint: "GET /v1/health",
              description: "The API response does not include a Strict-Transport-Security (HSTS) header.",
              evidence: "Header 'strict-transport-security' was absent from HTTP response headers.",
              impact: "Clients may be susceptible to protocol downgrade attacks on initial requests.",
              remediation: "Set 'Strict-Transport-Security: max-age=63072000; includeSubDomains; preload' on all HTTPS responses.",
            },
            {
              targetId: target.id,
              title: "Permissive CORS Origin Configuration",
              vulnerabilityType: "CORS Misconfiguration",
              owaspCategory: "API8:2023 Security Misconfiguration",
              severity: Severity.HIGH,
              confidence: Confidence.HIGH,
              endpoint: "GET /v1/users",
              description: "The API returns a wildcard Access-Control-Allow-Origin header.",
              evidence: "Access-Control-Allow-Origin: *",
              impact: "Untrusted browser origins may be able to read public or improperly authenticated responses.",
              remediation: "Restrict Access-Control-Allow-Origin to an explicit allowlist of trusted origins.",
            },
            {
              targetId: target.id,
              title: "Missing Rate Limiting Response Headers",
              vulnerabilityType: "Unrestricted Resource Consumption",
              owaspCategory: "API4:2023 Unrestricted Resource Consumption",
              severity: Severity.LOW,
              confidence: Confidence.MEDIUM,
              endpoint: "POST /v1/auth/login",
              description: "No standard rate limiting headers (X-RateLimit-*, RateLimit-*, Retry-After) were detected.",
              evidence: "Observed headers did not include rate limit metadata.",
              impact: "Clients cannot determine throttling boundaries, and endpoints may lack rate limiting controls.",
              remediation: "Implement sliding-window rate limiting and expose standard RateLimit-* headers.",
            },
          ],
        },
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: admin.id,
        action: "SEED_INITIALIZED",
        resourceType: "SYSTEM",
        resourceId: scan.id,
        metadata: { env: "development" },
      },
    });
  }

  console.log("Seed completed successfully.");
  console.log("Dev Admin: admin@sentrix.ai / Admin@Sentrix2026!");
  console.log("Dev Analyst: analyst@sentrix.ai / Analyst@Sentrix2026!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
