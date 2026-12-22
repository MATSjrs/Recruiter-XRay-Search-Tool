import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Flowly Sourcing — LinkedIn X-Ray Engine",
  description:
    "Personalized LinkedIn X-Ray Boolean search builder for HR recruiters with tabular view and PDF export.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={inter.variable}>
      <body className="font-sans min-h-screen bg-flowly-bg text-slate-900">
        {children}
      </body>
    </html>
  );
}
