import Image from "next/image";
import { Building2, CalendarDays, UsersRound } from "lucide-react";
import { PerbekasMembershipSection } from "@/components/sections/perbekas-membership-section";
import { PerbekasOpeningCover } from "@/components/sections/perbekas-opening-cover";
import { BRAND, SECTION_IDS } from "@/lib/constants";

const ASSOCIATION_FACTS = [
  {
    icon: CalendarDays,
    title: "Ditubuhkan pada 1989",
    description:
      "PERBEKAS diasaskan oleh bekas Pegawai Tertinggi, Pegawai Kanan dan Pegawai Kastam.",
  },
  {
    icon: Building2,
    title: "Persatuan bekas Kastam",
    description:
      "Persatuan Bekas Kastam Malaysia menjadi pusat maklumat dan interaksi untuk ahli serta pengunjung.",
  },
  {
    icon: UsersRound,
    title: "Ahli dan keluarga",
    description:
      "Skim ini dibuka kepada ahli PERBEKAS dan PEJASMA, seorang pasangan dan anak-anak tanpa had umur.",
  },
];

export default function Home() {
  return (
    <>
      <PerbekasOpeningCover />
      <section
        id={SECTION_IDS.utama}
        className="scroll-mt-20"
        style={{ background: "var(--color-brand-green)", color: "#fff" }}
      >
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:px-8 lg:py-14">
          <div className="py-2">
            <p className="mb-3 inline-flex rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-white/90">
              Ditubuhkan pada tahun 1989
            </p>
            <h1 className="max-w-xl text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              {BRAND.tagline}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              Maklumat skim pengurusan jenazah untuk ahli dan keluarga dalam
              modul bersama {BRAND.tagline}.
            </p>
            <a
              href={`#${SECTION_IDS.pakej}`}
              className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-bold transition-colors hover:bg-sky-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              style={{ color: "var(--color-brand-green)" }}
            >
              Lihat skim dan manfaat
            </a>
          </div>

          <figure className="overflow-hidden rounded-2xl border border-white/20 bg-white/10 shadow-2xl">
            <Image
              src="/perbekas/images/perbekas-hero.png"
              alt="Laman sambutan Persatuan Bekas Kastam Malaysia"
              width={1375}
              height={469}
              priority
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="h-auto w-full"
            />
          </figure>
        </div>
      </section>

      <section
        id={SECTION_IDS.sejarah}
        aria-labelledby="about-title"
        className="scroll-mt-20 py-14 sm:py-16"
        style={{ background: "var(--color-brand-ivory)" }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <p className="mb-2 text-sm font-bold uppercase tracking-[0.12em]" style={{ color: "var(--color-brand-green-light)" }}>
              Mengenai PERBEKAS
            </p>
            <h2 id="about-title" className="text-2xl font-extrabold leading-tight sm:text-3xl" style={{ color: "var(--color-brand-green)" }}>
              Menghubungkan ahli dan keluarga
            </h2>
            <p className="mt-3 leading-relaxed" style={{ color: "var(--color-brand-text-muted)" }}>
              Persatuan Bekas Kastam Malaysia (PERBEKAS) ditubuhkan pada tahun
              1989 oleh bekas pegawai kanan dan pegawai Kastam. Modul khairat ini
              turut dibuka kepada ahli Persatuan Bekas Penjawat Awam &amp; Swasta
              Malaysia (PEJASMA) dan keluarga.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {ASSOCIATION_FACTS.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="rounded-2xl border bg-white p-5 shadow-sm sm:p-6"
                style={{ borderColor: "var(--color-brand-border)" }}
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl" style={{ background: "var(--color-brand-sage-soft)", color: "var(--color-brand-green)" }}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold" style={{ color: "var(--color-brand-green)" }}>{title}</h3>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--color-brand-text-muted)" }}>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <PerbekasMembershipSection />
    </>
  );
}
