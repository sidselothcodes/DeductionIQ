/**
 * app/layout.tsx
 * Root App Router layout. Loads Open Sans globally via next/font/google,
 * sets the page background to white, applies the global stylesheet, and
 * exposes app metadata (title, description) used by the browser tab.
 */

import type { Metadata } from "next";
import { Open_Sans } from "next/font/google";
import "./globals.css";

const openSans = Open_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-open-sans",
});

export const metadata: Metadata = {
  title: "DeductionIQ — Sunrise Snacks Co.",
  description:
    "AI-powered deduction classification and dispute generation for Sunrise Snacks Co.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={openSans.variable}>
      <body className="bg-white text-ink font-sans antialiased">{children}</body>
    </html>
  );
}
