"use client";

import React from "react";
import { motion } from "framer-motion";
import { ShieldCheck, FileText, CheckCircle2, AlertCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { ResponsiveContainer } from "@sakinah/ui";
import { SectionHeading } from "@sakinah/ui";
import { OrnamentalDivider } from "@sakinah/ui";

const syaratPenyertaan: React.ReactNode[] = [
  "Keahlian adalah terbuka kepada semua ahli Koperasi Hasil Dalam Negeri Malaysia Berhad / Kohasil dan kakitangan Lembaga Hasil Dalam Negeri (LHDN) yang berkhidmat di seluruh Malaysia (semua bangsa & agama).",
  "Tiada pemeriksaan / laporan kesihatan diperlukan untuk mendaftar pakej ini.",
  "Terdapat 3 Pakej Individu dan 3 Pakej Keluarga yang boleh didaftarkan untuk mereka yang berumur 18 tahun ke atas. Pakej Keluarga meliputi perlindungan kepada ahli, pasangan dan anak-anak (jumlah anak mengikut kategori pakej).",
  <>Pihak peserta juga boleh menambah pendaftaran untuk anak (luar dari pakej keluarga) yang berumur 18 tahun ke atas dan juga ibu bapa / mertua / adik / kakak / abang / ibu @ bapa saudara sebagai peserta tambahan. <span className="text-red-600">Ahli wajib mendaftar diri sendiri terlebih dahulu.</span></>,
  "Hanya pakej individu 10 (RM10 sebulan) terbuka kepada peserta tambahan yang berumur 18 tahun hingga 65 tahun. Mereka yang berumur 66 tahun pada tarikh / hari pendaftaran tidak boleh didaftarkan. Perlindungan maksimum adalah sehingga 70 tahun. \n \n (contoh daftar : anak kedua (14 tahun)  dan ketiga (11 tahun) telah sedia didaftarkan didalam pakej keluarga 20. anak sulung (berumur 21 tahun) yang sedang belajar di universiti didaftarkan sebagai peserta tambahan pakej 10 sebulan. Manfaat adalah mengikut pakej.",
  "Untuk bukan ahli Kohasil: tambahan caj proses pentadbiran RM1 sebulan akan dikenakan pada pemotong gaji utama. Contoh: En Ali mendaftar pakej keluarga 20 sebulan dan pakej Individu 10 untuk Ibu. Jumlah potongan gaji adalah RM20 + RM10 + RM1 = RM31 sebulan.",
  "Tempoh perlindungan untuk peserta dewasa pakej Individu dan keluarga adalah sehingga tamat perkhidmatan / berhenti mencarum manakala untuk peserta tambahan / ibu bapa adalah bersama tempoh perkhidmatan peserta utama / berhenti mencarum / sehingga berumur 70 tahun.",
  "Tempoh perlindungan untuk anak-anak (dalam pakej keluarga sahaja) pula adalah pada ketika mereka berumur 1 tahun sehingga 17 tahun. Perlindungan adalah untuk anak-anak yang telah didaftarkan sahaja. (Penting : sila hubungi kami untuk mendaftar keahlian anak apabila mendapat anak baharu (Tertakluk kepada kuota jumlah anak setiap pakej keluarga)",
  "Pendaftaran keahlian boleh dibuat pada setiap masa. Keahlian bermula setiap 01hb atau 15hb terdekat (kedepan) selepas pengesahan /penerimaan bayaran potongan gaji. Perlindungan bermula 30 hari dari tarikh tersebut. \n \n Contoh : Jika pengesahan / penerimaan bayaran potongan gaji pada tarikh 05 - 10hb Jan, mula keahlian adalah 15hb Jan. Mula perlindungan pula adalah selepas 30 hari iaitu pada 15hb Feb",
  "Dalam skim ini, pihak pengurusan Kohasil dan BJSB dilantik sebagai wakil untuk menguruskan tabung skim bantuan pengurusan jenazah lengkap 24 jam kepada para peserta yang berdaftar.",
  <>
    Apabila keahlian diluluskan, ahli boleh menyemak kad keahlian digital di pautan rasmi{" "}
    <a
      href="http://www.mysakinahpro.com.my/membership-card"
      target="_blank"
      rel="noopener noreferrer"
      className="underline hover:opacity-80 transition-opacity font-semibold break-all"
      style={{ color: "var(--color-brand-green)" }}
    >
      www.mysakinahpro.com.my/membership-card
    </a>
  </>
];

const syaratTuntutan = [
  "Semua kes kematian (biasa / kemalangan) hendaklah dilaporkan melalui talian Hotline 24 Jam: 011-1300 1999.",
  "Segala tuntutan kematian / kemalangan tidak dapat dituntut jika terjadi akibat daripada perbuatan membunuh diri, mabuk, dadah dan penglibatan dalam semua aktiviti yang menyalahi undang-undang.",
  "Salinan Permit pengebumian dan Kad Pengenalan si mati perlu dikemukakan kepada BJSB sebagai bukti sah kematian untuk tuntutan manfaat. Semua tuntutan adalah mengikut kategori peserta",
  "Bantuan Pengurusan Jenazah Lengkap (Muslim) akan diberikan mengikut lokasi (rumah / hospital) yang diminta waris. \n \n - Untuk Non Muslim: Bantuan Tunai Kebajikan RM1500 akan diberikan kepada waris dalam tempoh 24 jam setelah laporan kematian diterima dan disahkan.",
  "Peruntukan wang khairat akan digunakan jika kos pengurusan jenazah melebihi RM1500 pada hari kejadian.",
  "Bantuan Tunai RM1500 akan diberikan dalam masa 24 jam jika waris memilih untuk menguruskan sendiri bersama keluarga / khairat tempatan.",
  "Laporan Hospital dan Laporan Polis perlu disertakan untuk tuntutan kematian / kecacatan kekal akibat kemalangan (semua tuntutan kemalangan tertakluk kelulusan pihak Takaful).",
  "Untuk kematian akibat kemalangan, semua manfaat kematian biasa dan manfaat kematian / kemalangan boleh dituntut (mengikut terma syarat tuntutan).",
  "Untuk Tuntutan Kecacatan Kekal Akibat Kemalangan, bayaran maksimum tuntutan adalah bergantung kepada peratus (%) kecacatan kekal yang dialami dan disahkan oleh laporan Hospital. (Tertakluk kepada kelulusan pihak Takaful)",

  "Lain-lain manfaat akan disempurnakan mengikut tempoh pakej setelah BJSB menerima salinan Sijil Kematian (JPN) arwah si mati."
];

export default function SyaratPage() {
  return (
    <main className="py-12 lg:py-20" style={{ background: "var(--color-brand-cream)" }}>
      <ResponsiveContainer>
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold transition-colors"
            style={{ color: "var(--color-brand-green)" }}
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Laman Utama
          </Link>
        </div>

        <SectionHeading
          title="Terma & Syarat Penyertaan"
          subtitle="Syarat Penyertaan Skim & Syarat Tuntutan Manfaat Skim Khairat KOHASiL Raudhah"
          align="center"
        />

        <div className="mt-12 space-y-12">
          {/* Section 1: Syarat Penyertaan */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="rounded-2xl border p-6 sm:p-10 shadow-sm"
            style={{
              background: "#fff",
              borderColor: "var(--color-brand-border)",
            }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-xl text-white"
                style={{ background: "var(--color-brand-green)" }}
              >
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h2
                  className="text-xl sm:text-2xl font-bold"
                  style={{ fontFamily: "var(--font-heading)", color: "var(--color-brand-green)" }}
                >
                  Syarat-Syarat Penyertaan Dan Skop Perlindungan
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Panduan kelayakan dan pendaftaran ahli Kohasil & LHDN
                </p>
              </div>
            </div>

            <OrnamentalDivider className="mb-6" />

            <div className="space-y-4">
              {syaratPenyertaan.map((item, idx) => (
                <div key={idx} className="flex items-start gap-3.5 p-3.5 rounded-xl hover:bg-slate-50 transition-colors">
                  <div
                    className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold text-white mt-0.5"
                    style={{ background: "var(--color-brand-gold)" }}
                  >
                    {idx + 1}
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed font-medium">
                    {typeof item === "string" ? (
                      item.split(/<br\s*\/?>|\n/).map((line, lIdx, arr) => (
                        <span key={lIdx}>
                          {line}
                          {lIdx < arr.length - 1 && <br />}
                        </span>
                      ))
                    ) : (
                      item
                    )}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Section 2: Syarat Tuntutan */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="rounded-2xl border p-6 sm:p-10 shadow-sm"
            style={{
              background: "#fff",
              borderColor: "var(--color-brand-border)",
            }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-xl text-white"
                style={{ background: "var(--color-brand-gold)" }}
              >
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <h2
                  className="text-xl sm:text-2xl font-bold"
                  style={{ fontFamily: "var(--font-heading)", color: "var(--color-brand-green)" }}
                >
                  Syarat-Syarat Tuntutan Manfaat
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Prosedur dan dokumen sah tuntutan khairat kematian
                </p>
              </div>
            </div>

            <OrnamentalDivider className="mb-6" />

            <div className="space-y-4">
              {syaratTuntutan.map((item, idx) => (
                <div key={idx} className="flex items-start gap-3.5 p-3.5 rounded-xl hover:bg-slate-50 transition-colors">
                  <div
                    className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold text-white mt-0.5"
                    style={{ background: "var(--color-brand-green)" }}
                  >
                    {idx + 1}
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed font-medium">
                    {item.split(/<br\s*\/?>|\n/).map((line, lIdx, arr) => (
                      <span key={lIdx}>
                        {line}
                        {lIdx < arr.length - 1 && <br />}
                      </span>
                    ))}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </ResponsiveContainer>
    </main>
  );
}
