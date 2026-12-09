"use client";

import { useState } from "react";
import { CheckCircle2, HeartHandshake, ShieldCheck, UsersRound } from "lucide-react";
import { PerbekasApplicationModal } from "./perbekas-application-modal";
import { SECTION_IDS } from "@/lib/constants";

export function PerbekasMembershipSection() {
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <section
      id={SECTION_IDS.pakej}
      aria-labelledby="membership-title"
      className="scroll-mt-20 py-14 sm:py-16"
      style={{ background: "var(--color-brand-cream)" }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <p className="mb-2 text-sm font-bold uppercase tracking-[0.12em]" style={{ color: "var(--color-brand-green-light)" }}>
            Skim pengurusan jenazah
          </p>
          <h2 id="membership-title" className="text-2xl font-extrabold leading-tight sm:text-3xl" style={{ color: "var(--color-brand-green)" }}>
            Satu pakej untuk ahli dan keluarga
          </h2>
          <p className="mt-3 leading-relaxed" style={{ color: "var(--color-brand-text-muted)" }}>
            Yuran tahunan dikira mengikut bilangan peserta yang didaftarkan.
          </p>
        </div>

        <article className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border bg-white shadow-lg md:grid-cols-[0.82fr_1.18fr]" style={{ borderColor: "var(--color-brand-border)" }}>
          <div className="flex flex-col justify-center p-6 text-white sm:p-8 lg:p-10" style={{ background: "var(--color-brand-green)" }}>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-white/75">Yuran seorang peserta</p>
            <p className="mt-3 text-5xl font-extrabold tabular-nums sm:text-6xl">RM15</p>
            <p className="mt-2 text-lg font-semibold text-white/85">setahun untuk seorang</p>
            <div className="mt-7 flex items-center gap-3 border-t border-white/20 pt-5">
              <UsersRound className="h-5 w-5 shrink-0 text-sky-200" aria-hidden="true" />
              <p className="text-sm leading-relaxed text-white/85">
                Ahli PERBEKAS dan PEJASMA boleh mendaftar bersama seorang pasangan dan anak-anak tanpa had umur.
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8 lg:p-10">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" style={{ background: "var(--color-brand-sage-soft)", color: "var(--color-brand-green)" }}>
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-bold" style={{ color: "var(--color-brand-green)" }}>Manfaat pengurusan jenazah</h3>
                <p className="mt-1 text-sm leading-relaxed" style={{ color: "var(--color-brand-text-muted)" }}>
                  Manfaat sebanyak RM1,500 atau pengurusan jenazah lengkap, tertakluk kepada kelayakan dan proses PERBEKAS.
                </p>
              </div>
            </div>

            <ul className="mt-6 space-y-3">
              {[
                "Pakej tunggal: RM15 setahun bagi setiap peserta",
                "Terbuka kepada ahli PERBEKAS dan PEJASMA, seorang pasangan dan anak-anak",
                "Tiada had umur untuk anak-anak",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed" style={{ color: "var(--color-brand-text)" }}>
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--color-brand-green-light)" }} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => setIsFormOpen(true)}
              className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-center text-sm font-extrabold uppercase tracking-wide text-white transition-colors hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 sm:w-auto"
              style={{ background: "var(--color-brand-green)" }}
            >
              <HeartHandshake className="h-4 w-4" aria-hidden="true" />
              SILA LENGKAPKAN BORANG PERMOHONAN
            </button>
          </div>
        </article>
      </div>

      <PerbekasApplicationModal isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} />
    </section>
  );
}
