"use client";

import { Mail, MapPin, Phone } from "lucide-react";
import Image from "next/image";
import { BRAND } from "@/lib/constants";
import { ResponsiveContainer } from "@sakinah/ui";

export function PerbekasFooter() {
  return (
    <footer
      id="hubungi"
      className="border-t"
      style={{
        background: "var(--color-brand-green)",
        borderColor: "rgba(255,255,255,0.16)",
        color: "#fff",
      }}
      role="contentinfo"
    >
      <ResponsiveContainer className="py-10 lg:py-12">
        <div className="grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-end">
          <div>
            <Image
              src="/perbekas/images/perbekas-logo.png"
              alt={BRAND.fullName}
              width={129}
              height={30}
              className="mb-4 h-[30px] w-auto"
            />
            <h2 className="text-lg font-bold">{BRAND.tagline}</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/75">
              {BRAND.fullName} (PERBEKAS) &amp; Persatuan Bekas Penjawat Awam &amp;
              Swasta Malaysia (PEJASMA)
            </p>
          </div>

          <div className="flex flex-col gap-3 text-sm">
            <a
              href={BRAND.phoneLink}
              className="inline-flex min-h-11 items-center gap-3 rounded-lg text-white/90 hover:text-white"
            >
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              {BRAND.phone}
            </a>
            <a
              href={`mailto:${BRAND.email}`}
              className="inline-flex min-h-11 items-center gap-3 rounded-lg text-white/90 hover:text-white"
            >
              <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
              {BRAND.email}
            </a>
            <p className="flex items-start gap-3 text-white/75">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{BRAND.address}</span>
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-white/15 pt-5 text-xs text-white/65">
          <p>&copy; {new Date().getFullYear()} {BRAND.fullName}</p>
        </div>
      </ResponsiveContainer>
    </footer>
  );
}
