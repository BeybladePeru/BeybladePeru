import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "@/lib/services/notification.service";
import { SiteLayout } from "@/components/layouts/SiteLayout";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Federación Peruana de Beyblade",
  description: "Plataforma oficial de la comunidad Beyblade en Perú. Torneos, rankings, eventos y más.",
  keywords: ["beyblade", "peru", "torneos", "ranking", "comunidad", "beyblade x", "beyblade burst"],
  authors: [{ name: "Federación Peruana de Beyblade" }],
  openGraph: {
    title: "Federación Peruana de Beyblade",
    description: "Plataforma oficial de la comunidad Beyblade en Perú",
    url: "https://federacionperuanadebeyblade.com",
    siteName: "Federación Peruana de Beyblade",
    locale: "es_PE",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Toaster />
        <SiteLayout>{children}</SiteLayout>
      </body>
    </html>
  );
}
