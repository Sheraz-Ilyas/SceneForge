import type { Metadata } from "next";
import { Inter } from "next/font/google";

import { COMPANY_NAME, COMPANY_TAGLINE } from "@/constants/brand";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${COMPANY_NAME} — ${COMPANY_TAGLINE}`,
  description:
    "Browser-based 3D room planning, product configuration, and quotation estimates from Northframe Co.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.variable} min-h-full font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
