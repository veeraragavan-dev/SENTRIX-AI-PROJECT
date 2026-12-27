# SENTRIX AI

> **Secure Every API. Detect Every Risk.**

Production-oriented, AI-powered, non-destructive API Security Testing Platform built with Next.js App Router, TypeScript strict mode, Tailwind CSS, Prisma ORM, PostgreSQL, and server-side AI remediation analysis.

## Architecture

```text
prisma/
  schema.prisma        # Full relational schema (Users, Sessions, Targets, Scans, Findings, AI, Reports, AuditLogs)
  seed.ts              # Development-only fixture seed script
src/
  app/
    page.tsx           # Landing page
    features/          # Capabilities overview
    pricing/           # Free, Pro, Enterprise plans
    docs/              # Quick-start documentation
    login/             # Sign in
    register/          # Registration
    forgot-password/   # Password reset request
    dashboard/         # Security overview
    targets/           # API target CRUD & verification
    scans/             # Scan history & /scans/new launcher
    findings/          # Findings & AI analysis
    reports/           # PDF, JSON, CSV exports
    settings/          # Security preferences
    admin/             # RBAC-protected admin console
    api/v1/            # All backend REST route handlers
  components/
    layout/            # DashboardShell sidebar & topbar
    security/          # SeverityBadge & StatusBadge
  lib/
    auth/              # DB-backed HTTP-only sessions, bcrypt, RBAC helpers
    db/                # Prisma singleton
    security/          # AES-256-GCM crypto, SSRF validator, rate limiter, audit logger
    validation/        # Zod schemas
    scanning/          # Safe non-destructive scanning engine
    ai/                # Groq/OpenAI-compatible analyzer with deterministic fallback
    reports/           # PDF (pdf-lib) & CSV generators
    jobs/              # Background scan job processor
  types/               # Shared TypeScript interfaces & module registry
```

## Quick Start

1. Copy `.env.example` to `.env.local` and configure `DATABASE_URL` and `AUTH_SECRET`.
2. Install dependencies: `npm install`
3. Generate Prisma client: `npx prisma generate`
4. Push schema & seed dev data: `npx prisma db push && npx tsx prisma/seed.ts`
5. Start development server: `npm run dev`

## Vercel Deployment Checklist

1. Connect repository to Vercel.
2. Provision PostgreSQL (Neon or Supabase) and set `DATABASE_URL`.
3. Set `AUTH_SECRET`, `ENCRYPTION_KEY`, `NEXT_PUBLIC_APP_URL`, and `ALLOWED_ORIGINS`.
4. Optionally set `AI_PROVIDER`, `AI_API_KEY`, and `AI_MODEL` (defaults to safe deterministic fallback when unset).
5. Ensure `SCANNER_ALLOW_LOCAL_TARGETS="false"` in production.
6. Run `npx prisma migrate deploy` against the production database.
