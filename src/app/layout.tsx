import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SENTRIX AI — Secure Every API. Detect Every Risk.",
  description:
    "AI-powered, non-destructive API security assessment platform with OWASP API Security Top 10 coverage, automated remediation, and executive reporting.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F5F0E6] text-[#2A1710] antialiased selection:bg-[#57120F]/15 selection:text-[#57120F]">
        {children}
      </body>
    </html>
  );
}
