import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EFPlayground — Email Failover Simulator",
  description:
    "A local-first, deterministic playground for understanding multi-provider email failover without sending email.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
