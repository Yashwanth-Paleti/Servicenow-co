import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CommandCentreProvider } from "@/context/CommandCentreContext";
import { AppShell } from "@/components/layout/AppShell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Registrar Command Centre | Wellbeing Intelligence Dashboard",
  description:
    "ServiceNow Virtual Co-Innovation Day Track 05 — Centralized university wellbeing decision-support dashboard for monitoring, investigation, and intervention tracking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#f8fafc] text-slate-900">
        <CommandCentreProvider>
          <AppShell>{children}</AppShell>
        </CommandCentreProvider>
      </body>
    </html>
  );
}
