import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { prisma } from "@/lib/db/prisma";

export function getRiskLevelFromScore(score: number | null): string {
  if (score === null) return "INFORMATIONAL";
  if (score < 40) return "CRITICAL";
  if (score < 60) return "HIGH";
  if (score < 80) return "MEDIUM";
  if (score < 95) return "LOW";
  return "INFORMATIONAL";
}

function wrapText(text: string, maxChars = 95): string[] {
  const clean = (text ?? "").replace(/[^\x20-\x7E]/g, " ").replace(/\s+/g, " ").trim();
  if (!clean) return [""];
  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    if ((current + " " + w).trim().length <= maxChars) {
      current = (current + " " + w).trim();
    } else {
      if (current) lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function generatePdfReport(scanId: string): Promise<Uint8Array> {
  const scan = await prisma.scan.findUnique({
    where: { id: scanId },
    include: {
      target: true,
      findings: { orderBy: { createdAt: "desc" } },
      modules: true,
    },
  });

  if (!scan) throw new Error("Scan not found");

  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  let page = pdfDoc.addPage([595, 842]);
  let y = 795;

  const ensureSpace = (needed = 24) => {
    if (y < needed + 40) {
      page = pdfDoc.addPage([595, 842]);
      y = 795;
    }
  };

  const drawText = (
    text: string,
    size = 10,
    isBold = false,
    color = rgb(0.12, 0.16, 0.22),
    indent = 45
  ) => {
    const lines = wrapText(text, Math.max(40, Math.floor((500 - (indent - 45)) / (size * 0.52))));
    for (const line of lines) {
      ensureSpace(size + 8);
      page.drawText(line, {
        x: indent,
        y,
        size,
        font: isBold ? bold : font,
        color,
      });
      y -= size + 5;
    }
  };

  const severityCounts = {
    CRITICAL: scan.findings.filter((f) => f.severity === "CRITICAL").length,
    HIGH: scan.findings.filter((f) => f.severity === "HIGH").length,
    MEDIUM: scan.findings.filter((f) => f.severity === "MEDIUM").length,
    LOW: scan.findings.filter((f) => f.severity === "LOW").length,
    INFO: scan.findings.filter((f) => f.severity === "INFO").length,
  };
  const riskLevel = getRiskLevelFromScore(scan.riskScore);

  // Header
  drawText("SENTRIX AI — API Security Assessment Report", 17, true, rgb(0.0, 0.55, 0.36));
  drawText("Secure Every API. Detect Every Risk.", 9, false, rgb(0.35, 0.45, 0.55));
  y -= 8;

  // Scan Metadata
  drawText("Assessment Overview", 13, true);
  drawText(`Scan ID: ${scan.id}`, 9);
  drawText(`Target Name: ${scan.target.name}`, 10, true);
  drawText(`Base URL: ${scan.target.baseUrl}`, 9);
  drawText(`Scan Profile: ${scan.scanProfile} | Status: ${scan.status}`, 9);
  drawText(`Started: ${scan.startedAt ? scan.startedAt.toISOString() : "N/A"} | Completed: ${scan.completedAt ? scan.completedAt.toISOString() : "N/A"}`, 9);
  drawText(`Overall Risk Score: ${scan.riskScore ?? "N/A"}/100 | Risk Level: ${riskLevel}`, 10, true, rgb(0.0, 0.45, 0.65));
  y -= 8;

  // Severity Distribution
  drawText("Severity Distribution", 13, true);
  drawText(
    `CRITICAL: ${severityCounts.CRITICAL}   |   HIGH: ${severityCounts.HIGH}   |   MEDIUM: ${severityCounts.MEDIUM}   |   LOW: ${severityCounts.LOW}   |   INFO: ${severityCounts.INFO}`,
    10,
    true
  );
  y -= 8;

  // Executive Summary
  drawText("Executive Summary", 13, true);
  drawText(
    scan.summary ||
      `Security assessment completed with ${scan.findings.length} finding(s) and a risk score of ${scan.riskScore ?? "N/A"}/100.`,
    9
  );
  y -= 8;

  // Findings
  drawText(`Security Findings (${scan.findings.length})`, 13, true);
  if (scan.findings.length === 0) {
    drawText("No actionable vulnerabilities were recorded for the executed modules.", 9);
  } else {
    for (const f of scan.findings) {
      ensureSpace(65);
      drawText(`[${f.severity}] ${f.title}`, 11, true, rgb(0.1, 0.14, 0.2));
      drawText(`Finding ID: ${f.id} | Category: ${f.owaspCategory ?? f.vulnerabilityType} | Status: ${f.status}`, 8, false, rgb(0.35, 0.42, 0.5), 55);
      drawText(`Affected Endpoint: ${f.endpoint}`, 9, false, rgb(0.0, 0.42, 0.6), 55);
      drawText(`Description: ${f.description}`, 9, false, rgb(0.15, 0.18, 0.24), 55);
      drawText(`Evidence: ${f.evidence}`, 9, false, rgb(0.15, 0.18, 0.24), 55);
      drawText(`Remediation: ${f.remediation}`, 9, false, rgb(0.05, 0.42, 0.25), 55);
      y -= 6;
    }
  }

  // Module Coverage
  y -= 8;
  drawText("Module Coverage", 13, true);
  for (const m of scan.modules) {
    drawText(`- ${m.moduleName}: ${m.tested ? "TESTED" : "NOT_TESTED"} (${m.resultSummary ?? m.status})`, 9);
  }

  return pdfDoc.save();
}

export function generateCsvReport(
  findings: Array<{
    id: string;
    title: string;
    vulnerabilityType: string;
    owaspCategory: string | null;
    severity: string;
    description: string;
    endpoint: string;
    evidence: string;
    remediation: string;
    status: string;
  }>
): string {
  const escape = (v: string) => `"${(v ?? "").replace(/"/g, '""')}"`;
  const headers = [
    "Finding ID",
    "Title",
    "Category",
    "Severity",
    "Description",
    "Affected Endpoint",
    "Evidence",
    "Remediation",
    "Status",
  ];
  const rows = findings.map((f) =>
    [
      escape(f.id),
      escape(f.title),
      escape(f.owaspCategory ?? f.vulnerabilityType ?? ""),
      escape(f.severity),
      escape(f.description),
      escape(f.endpoint),
      escape(f.evidence),
      escape(f.remediation),
      escape(f.status),
    ].join(",")
  );
  return [headers.join(","), ...rows].join("\n");
}
