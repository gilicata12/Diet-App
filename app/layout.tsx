import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Daily Health Tracker",
  description: "A calm daily tracker for food, movement, weight, and symptoms.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Daily Health Tracker",
  },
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
