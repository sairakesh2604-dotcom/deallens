import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DealLens | Real Estate Investment Analysis",
  description:
    "Discover, evaluate and compare real estate investment opportunities with transparent financial insights.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}