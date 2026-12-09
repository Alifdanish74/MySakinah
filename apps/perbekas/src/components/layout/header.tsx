// File: src/components/layout/header.tsx
import { BRAND } from "@/lib/constants";
import { SECTION_IDS } from "@/lib/constants";
import { DesktopNavigation } from "./desktop-navigation";
import Image from "next/image";

export function Header() {
  return (
    <header
      className="sticky top-0 z-40 w-full"
      style={{
        background: "rgba(9, 9, 67, 0.97)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderBottom: "1px solid var(--color-brand-border)",
        boxShadow: "0 2px 12px rgba(9, 9, 67, 0.12)",
      }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <a
          href={`#${SECTION_IDS.utama}`}
          className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 rounded-lg"
          style={{ "--tw-ring-color": "var(--color-brand-gold)" } as React.CSSProperties}
          aria-label={`${BRAND.tagline} — kembali ke bahagian utama`}
        >
          <Image
            src="/perbekas/images/perbekas-logo.png"
            alt={BRAND.fullName}
            width={129}
            height={30}
            className="h-[30px] w-auto"
          />
          <span className="text-xs font-bold text-white sm:text-sm">
            {BRAND.tagline}
          </span>
        </a>

        {/* Desktop Navigation */}
        <DesktopNavigation />

        {/* CTA */}
        <a
          href={`#${SECTION_IDS.pakej}`}
          className="btn-primary hidden text-sm lg:inline-flex"
          style={{ padding: "0.625rem 1.25rem", minHeight: "40px", background: "#d8f2fc", color: "#090943" }}
          aria-label="Lengkapkan borang permohonan PERBEKAS"
        >
          Permohonan
        </a>
      </div>
    </header>
  );
}
