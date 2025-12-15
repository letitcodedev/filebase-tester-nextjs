import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Filebase Tester - Test Your IPFS Uploads",
  description:
    "A simple tool to test Filebase IPFS uploads. Enter your credentials, upload a file, and get your IPFS link instantly.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-gray-50 min-h-screen">{children}</body>
    </html>
  );
}
