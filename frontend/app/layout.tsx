// src/app/layout.tsx

import type { Metadata } from "next";
import "./globals.css";
import { OfflineIndicator } from "@/components/OfflineIndicator";

export const metadata: Metadata = {
  title: "BudgetBox – Offline-First Budgeting",
  description:
    "BudgetBox is an offline-first personal budgeting app with local-first storage and sync.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {/* Global offline banner (shows only when offline) */}
        <OfflineIndicator />

        {/* Main app content */}
        {children}
      </body>
    </html>
  );
}
