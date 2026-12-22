import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/providers/auth-provider";
import { Toaster } from "sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BAI Incubator — AI Agent Marketplace & Orchestration",
  description:
    "Connect your business systems, discover compatible AI agents, choose your security environment, and execute intelligent workflows through one centralized platform.",
  icons: {
    icon: "/bai-logo.jpeg",
    apple: "/bai-logo.jpeg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased">
        <AuthProvider>
          {children}
          <Toaster position="top-right" richColors closeButton duration={4000} theme="light" />
        </AuthProvider>
      </body>
    </html>
  );
}
