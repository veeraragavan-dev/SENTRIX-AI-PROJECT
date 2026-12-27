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
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#080D12] text-[#F1F5F9] antialiased selection:bg-[#00F5A0]/20 selection:text-[#00F5A0]">
        {children}
      </body>
    </html>
  );
}
