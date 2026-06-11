import type { Metadata } from "next";
import "./globals.css";
import { config } from "@/config";

export const metadata: Metadata = {
  title: `${config.reportTitle} | ${config.firmName}`,
  description: `${config.reportTitle} — ${config.reportSubtitle}. Compiled by the ${config.teamName}.`,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
