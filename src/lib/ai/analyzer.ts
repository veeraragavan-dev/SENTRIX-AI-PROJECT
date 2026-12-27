import { z } from "zod";

export const aiFindingAnalysisSchema = z.object({
  explanation: z.string(),
  rootCause: z.string(),
  businessImpact: z.string(),
  remediation: z.string(),
  codeExample: z.string(),
  priority: z.enum(["P0 - Immediate", "P1 - High", "P2 - Medium", "P3 - Low"]),
});

export type AiFindingAnalysisOutput = z.infer<typeof aiFindingAnalysisSchema>;

export interface FindingInputForAi {
  title: string;
  vulnerabilityType: string;
  severity: string;
  endpoint: string;
  evidence: string;
  description: string;
  remediation: string;
  owaspCategory?: string | null;
}

function buildDeterministicFallback(finding: FindingInputForAi): AiFindingAnalysisOutput {
  const priorityMap: Record<string, AiFindingAnalysisOutput["priority"]> = {
    CRITICAL: "P0 - Immediate",
    HIGH: "P1 - High",
    MEDIUM: "P2 - Medium",
    LOW: "P3 - Low",
    INFO: "P3 - Low",
  };

  return {
    explanation: `Scanner evidence on ${finding.endpoint} indicates: ${finding.description} Observed evidence: ${finding.evidence}`,
    rootCause: `${finding.vulnerabilityType} (${finding.owaspCategory ?? "API Configuration"}) is typically caused by missing or overly permissive server/gateway defaults.`,
    businessImpact: `If unaddressed, this ${finding.severity.toLowerCase()} issue could weaken your API security posture and increase exposure of ${finding.endpoint}.`,
    remediation: finding.remediation,
    codeExample: `// Example hardening header middleware (Next.js / Express)\nresponse.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");\nresponse.headers.set("X-Content-Type-Options", "nosniff");\nresponse.headers.set("X-Frame-Options", "DENY");`,
    priority: priorityMap[finding.severity] ?? "P2 - Medium",
  };
}

export async function analyzeFindingWithAi(finding: FindingInputForAi): Promise<{
  provider: string;
  model: string;
  analysis: AiFindingAnalysisOutput;
}> {
  const provider = process.env.AI_PROVIDER || "groq";
  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL || "llama-3.3-70b-versatile";
  const baseUrl = process.env.AI_BASE_URL || "https://api.groq.com/openai/v1";

  if (!apiKey || provider === "mock") {
    return {
      provider: "sentrix-deterministic-fallback",
      model: "rule-based-v1",
      analysis: buildDeterministicFallback(finding),
    };
  }

  try {
    const prompt = `You are a defensive API security analyst. Analyze ONLY the verified scanner finding below. Do NOT invent findings, endpoints, or claim untested controls are safe. Return strict JSON with keys: explanation, rootCause, businessImpact, remediation, codeExample, priority (one of: "P0 - Immediate", "P1 - High", "P2 - Medium", "P3 - Low").

Finding:
- Title: ${finding.title}
- Type: ${finding.vulnerabilityType}
- Severity: ${finding.severity}
- Endpoint: ${finding.endpoint}
- Evidence: ${finding.evidence}
- Description: ${finding.description}
- Suggested Remediation: ${finding.remediation}`;

    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "You output concise, accurate JSON for API security remediation." },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!res.ok) {
      throw new Error(`AI provider HTTP ${res.status}`);
    }

    const json = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = json.choices?.[0]?.message?.content;
    if (!content) throw new Error("Empty AI response");

    const parsed = aiFindingAnalysisSchema.parse(JSON.parse(content));
    return { provider, model, analysis: parsed };
  } catch (err) {
    console.error("AI provider unavailable, using deterministic fallback:", err);
    return {
      provider: "sentrix-deterministic-fallback",
      model: "rule-based-v1",
      analysis: buildDeterministicFallback(finding),
    };
  }
}

export async function generateScanExecutiveSummary(params: {
  targetName: string;
  baseUrl: string;
  riskScore: number | null;
  findings: Array<{ title: string; severity: string; endpoint: string }>;
}): Promise<{ summary: string; provider: string; model: string }> {
  const counts = params.findings.reduce(
    (acc, f) => {
      acc[f.severity] = (acc[f.severity] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const summary =
    `Security assessment of ${params.targetName} (${params.baseUrl}) recorded a score of ${params.riskScore ?? 100}/100 ` +
    `with ${params.findings.length} finding(s): ` +
    `${counts.CRITICAL ?? 0} Critical, ${counts.HIGH ?? 0} High, ${counts.MEDIUM ?? 0} Medium, ${counts.LOW ?? 0} Low. ` +
    `Prioritize addressing the highest-severity findings first and review any modules marked NOT_TESTED.`;

  return { summary, provider: "sentrix-deterministic-fallback", model: "summary-v1" };
}
