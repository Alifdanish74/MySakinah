// File: src/app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { MobileBottomNavigation } from "@/components/layout/mobile-bottom-navigation";
import { PerbekasFooter } from "@/components/layout/perbekas-footer";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.mysakinahpro.com.my/perbekas"
  ),
  alternates: {
    canonical: "https://www.mysakinahpro.com.my/perbekas",
  },
  title: "KHAIRAT KEMATIAN PERSATUAN BEKAS KASTAM MALAYSIA (PERBEKAS)",
  description: "Khairat kematian PERBEKAS untuk ahli dan keluarga — RM15 setahun bagi seorang.",
  keywords: [
    "PERBEKAS",
    "Persatuan Bekas Kastam Malaysia",
    "pengurusan jenazah",
    "permohonan keahlian",
  ],
  authors: [{ name: "Persatuan Bekas Kastam Malaysia" }],
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "ms_MY",
    url: "https://www.mysakinahpro.com.my/perbekas",
    siteName: "PERBEKAS",
    title: "KHAIRAT KEMATIAN PERSATUAN BEKAS KASTAM MALAYSIA (PERBEKAS)",
    description: "Khairat kematian PERBEKAS untuk ahli dan keluarga — RM15 setahun bagi seorang.",
    images: [
      {
        url: "/perbekas/images/perbekas-hero.png",
        width: 1375,
        height: 469,
        alt: "Laman utama Persatuan Bekas Kastam Malaysia",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "KHAIRAT KEMATIAN PERSATUAN BEKAS KASTAM MALAYSIA (PERBEKAS)",
    description: "Khairat kematian PERBEKAS untuk ahli dan keluarga — RM15 setahun bagi seorang.",
    images: ["/perbekas/images/perbekas-hero.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ms"
      className={`${inter.variable} scroll-smooth`}
    >
      <body className="min-h-dvh flex flex-col antialiased relative" style={{ background: "var(--color-brand-ivory)" }}>
        {/* Accessibility skip link */}
        <a href="#main-content" className="skip-link">
          Langkau ke kandungan utama
        </a>

        <Header />

        <main id="main-content" className="flex-1 pb-mobile-nav" tabIndex={-1}>
          {children}
        </main>

        <PerbekasFooter />
        <MobileBottomNavigation />
      </body>
    </html>
  );
}
