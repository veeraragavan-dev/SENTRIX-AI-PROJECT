import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { prisma } from "@/lib/db/prisma";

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
  let y = 790;

  const drawText = (text: string, size = 10, isBold = false, color = rgb(0.1, 0.14, 0.18)) => {
    if (y < 60) {
      page = pdfDoc.addPage([595, 842]);
      y = 790;
    }
    const clean = text.replace(/[^\x20-\x7E]/g, " ");
    page.drawText(clean.slice(0, 105), {
      x: 45,
      y,
      size,
      font: isBold ? bold : font,
      color,
    });
    y -= size + 6;
  };

  drawText("SENTRIX AI — API Security Assessment Report", 18, true, rgb(0.02, 0.55, 0.38));
  drawText(`Scan ID: ${scan.id}`, 9);
  drawText(`Target: ${scan.target.name} (${scan.target.baseUrl})`, 10, true);
  drawText(`Status: ${scan.status} | Profile: ${scan.scanProfile} | Security Score: ${scan.riskScore ?? "N/A"}/100`, 10);
  drawText(`Generated: ${new Date().toISOString()}`, 9);
  y -= 10;

  drawText("Executive Summary", 13, true);
  drawText(scan.summary || "No executive summary recorded.", 10);
  y -= 10;

  drawText(`Findings (${scan.findings.length})`, 13, true);
  if (scan.findings.length === 0) {
    drawText("No findings recorded for the executed modules.", 10);
  } else {
    for (const f of scan.findings) {
      drawText(`[${f.severity}] ${f.title}`, 11, true);
      drawText(`Endpoint: ${f.endpoint} | OWASP: ${f.owaspCategory ?? "N/A"} | Status: ${f.status}`, 9);
      drawText(`Evidence: ${f.evidence}`, 9);
      drawText(`Remediation: ${f.remediation}`, 9);
      y -= 6;
    }
  }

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
    severity: string;
    title: string;
    endpoint: string;
    owaspCategory: string | null;
    status: string;
    evidence: string;
    remediation: string;
  }>
): string {
  const escape = (v: string) => `"${(v ?? "").replace(/"/g, '""')}"`;
  const headers = ["ID", "Severity", "Title", "Endpoint", "OWASP", "Status", "Evidence", "Remediation"];
  const rows = findings.map((f) =>
    [
      escape(f.id),
      escape(f.severity),
      escape(f.title),
      escape(f.endpoint),
      escape(f.owaspCategory ?? ""),
      escape(f.status),
      escape(f.evidence),
      escape(f.remediation),
    ].join(",")
  );
  return [headers.join(","), ...rows].join("\n");
}
