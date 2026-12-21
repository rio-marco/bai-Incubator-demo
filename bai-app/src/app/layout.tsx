import type { Metadata } from "next";
import { Inter } from "next/font/google";
// @ts-expect-error Next.js handles global CSS imports at build time.
import "./globals.css";
import { AuthProvider } from "@/components/providers/auth-provider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BAI Incubator — AI Agent Marketplace & Orchestration",
  description:
    "Connect your business systems, discover compatible AI agents, choose your security environment, and execute intelligent workflows through one centralized platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
