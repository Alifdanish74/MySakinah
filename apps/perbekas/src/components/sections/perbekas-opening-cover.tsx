"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { BRAND } from "@/lib/constants";

export function PerbekasOpeningCover() {
  const [isVisible, setIsVisible] = useState(true);
  const enterButtonRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isVisible) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    enterButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsVisible(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isVisible]);

  function enterSite() {
    setIsVisible(false);
    window.requestAnimationFrame(() => {
      document.getElementById("main-content")?.focus({ preventScroll: true });
    });
  }

  const transition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.65, ease: "easeInOut" as const };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.section
          role="dialog"
          aria-modal="true"
          aria-label={`Pengenalan Khairat Kematian ${BRAND.tagline}`}
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: "-8%" }}
          transition={transition}
          className="fixed inset-0 z-[9999] flex min-h-dvh items-center justify-center overflow-y-auto px-4 py-8 text-center sm:px-6"
          style={{
            background:
              "radial-gradient(ellipse at 50% 20%, rgba(216,242,252,0.16), transparent 52%), linear-gradient(145deg, #090943, #10275c 62%, #090943)",
          }}
        >
          <div className="pointer-events-none absolute inset-0 opacity-20" aria-hidden="true">
            <div className="absolute -left-24 top-1/4 h-64 w-64 rounded-full border border-sky-100/40 sm:h-96 sm:w-96" />
            <div className="absolute -right-32 bottom-[-8rem] h-80 w-80 rounded-full border border-sky-100/40 sm:h-[30rem] sm:w-[30rem]" />
          </div>

          <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...transition, delay: reduceMotion ? 0 : 0.1 }}
              className="mb-6 w-full overflow-hidden rounded-2xl border border-white/25 bg-white shadow-2xl sm:mb-8"
            >
              <Image
                src="/perbekas/images/perbekas-hero.png"
                alt="Persatuan Bekas Kastam Malaysia — PERBEKAS"
                width={1375}
                height={469}
                priority
                sizes="(max-width: 768px) 100vw, 768px"
                className="h-auto w-full"
              />
            </motion.div>

            <motion.h1
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...transition, delay: reduceMotion ? 0 : 0.2 }}
              className="max-w-2xl text-2xl font-black uppercase leading-tight tracking-wide text-white drop-shadow-lg sm:text-3xl md:text-4xl"
            >
              <span className="block text-sky-200">Khairat Kematian</span>
              <span className="mt-3 block">{BRAND.tagline}</span>
            </motion.h1>
            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...transition, delay: reduceMotion ? 0 : 0.28 }}
              className="mt-4 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base"
            >
              Khairat kematian untuk ahli Persatuan Bekas Kastam Malaysia
              (PERBEKAS) dan Persatuan Bekas Penjawat Awam &amp; Swasta Malaysia
              (PEJASMA) serta keluarga. Yuran RM15 setahun seorang.
            </motion.p>

            <motion.button
              ref={enterButtonRef}
              type="button"
              onClick={enterSite}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...transition, delay: reduceMotion ? 0 : 0.36 }}
              whileHover={reduceMotion ? undefined : { scale: 1.03 }}
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              className="mt-7 inline-flex min-h-12 w-full max-w-md items-center justify-center gap-2 rounded-full bg-sky-100 px-6 py-3 text-center text-xs font-black uppercase tracking-wide text-blue-950 shadow-xl transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:mt-8 sm:text-sm"
            >
              <span>Tekan untuk mengetahui lebih lanjut</span>
              <ChevronDown className="h-5 w-5 shrink-0" aria-hidden="true" />
            </motion.button>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
