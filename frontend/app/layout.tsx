import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import { LayoutWithNav } from "@/components/LayoutWithNav";
import { OnboardingModal } from "@/components/OnboardingModal";
import { ToastProvider } from "@/components/Toast";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "VulnLabX — CTF Training",
  description: "Personal CTF platform for OWASP Top 10 and web vulnerabilities. Local use only.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" className={inter.variable}>
        <body className="min-h-screen bg-background text-text-primary antialiased">
          <ToastProvider>
            <div className="flex min-h-screen flex-col">
              <LayoutWithNav>{children}</LayoutWithNav>
            </div>
            <OnboardingModal />
          </ToastProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
