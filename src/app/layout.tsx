import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: "AssetFlow - Enterprise Asset & Resource Management",
  description: "Centralized ERP platform for physical asset tracking, lifecycle management, resource bookings, approvals, and audits.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#0B0D12] text-slate-400 min-h-screen">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
