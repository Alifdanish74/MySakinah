import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { ResponsiveContainer } from "@sakinah/ui";
import { BRAND } from "@/lib/constants";

const terms = [
  "Skim ini terbuka kepada ahli PERBEKAS dan PEJASMA, seorang pasangan dan anak-anak tanpa had umur.",
  "Yuran ialah RM15 setahun bagi setiap peserta yang didaftarkan.",
  "Manfaat yang dinyatakan ialah pengurusan jenazah RM1,500 atau pengurusan jenazah lengkap.",
  "Kelayakan dan proses manfaat adalah tertakluk kepada pengesahan serta syarat rasmi skim.",
];

export default function SyaratPage() {
  return (
    <main className="min-h-[65dvh] py-12 sm:py-16" style={{ background: "var(--color-brand-cream)" }}>
      <ResponsiveContainer>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold"
          style={{ color: "var(--color-brand-green)" }}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke laman utama
        </Link>

        <section className="mt-8 rounded-3xl border bg-white p-6 shadow-sm sm:p-9" style={{ borderColor: "var(--color-brand-border)" }}>
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white" style={{ background: "var(--color-brand-green)" }}>
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold uppercase tracking-wide" style={{ color: "var(--color-brand-green-light)" }}>{BRAND.tagline}</p>
              <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl" style={{ color: "var(--color-brand-green)" }}>Maklumat skim</h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed" style={{ color: "var(--color-brand-text-muted)" }}>
                Ringkasan ini berdasarkan butiran yang diberikan untuk permohonan. Sila hubungi PERBEKAS untuk pengesahan terma penuh.
              </p>
            </div>
          </div>

          <ul className="mt-7 space-y-4">
            {terms.map((term) => (
              <li key={term} className="flex items-start gap-3 rounded-xl p-3" style={{ background: "var(--color-brand-sage-soft)" }}>
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full" style={{ background: "var(--color-brand-green-light)" }} aria-hidden="true" />
                <p className="text-sm leading-relaxed" style={{ color: "var(--color-brand-text)" }}>{term}</p>
              </li>
            ))}
          </ul>
        </section>
      </ResponsiveContainer>
    </main>
  );
}
