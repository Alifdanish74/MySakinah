"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, Check, CheckCircle2, Copy, Download, Loader2, Phone, Plus, Trash2, UsersRound, X } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { PERBEKAS_ANNUAL_FEE_PER_PERSON } from "@/lib/pakej";

type PersonDraft = {
  nama: string;
  ic: string;
};

type ChildDraft = PersonDraft & {
  id: string;
};

type SubmissionStatus = "idle" | "loading" | "success" | "error";

const MALAYSIAN_STATES = [
  "Johor",
  "Kedah",
  "Kelantan",
  "Melaka",
  "Negeri Sembilan",
  "Pahang",
  "Perak",
  "Perlis",
  "Pulau Pinang",
  "Sabah",
  "Sarawak",
  "Selangor",
  "Terengganu",
  "Wilayah Persekutuan Kuala Lumpur",
  "Wilayah Persekutuan Labuan",
  "Wilayah Persekutuan Putrajaya",
] as const;

const HUBUNGAN_OPTIONS = [
  "ABANG",
  "KAKAK",
  "ADIK",
  "KAWAN RAPAT PERBEKAS"
] as const;

function formatIC(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 12);
  if (digits.length <= 6) return digits;
  if (digits.length <= 8) return `${digits.slice(0, 6)}-${digits.slice(6)}`;
  return `${digits.slice(0, 6)}-${digits.slice(6, 8)}-${digits.slice(8)}`;
}

function PersonFields({
  id,
  title,
  person,
  onChange,
  requiredName = true,
}: {
  id: string;
  title: string;
  person: PersonDraft;
  onChange: (field: keyof PersonDraft, value: string) => void;
  requiredName?: boolean;
}) {
  return (
    <fieldset className="space-y-4 rounded-2xl border bg-white p-4 sm:p-5" style={{ borderColor: "var(--color-brand-border)" }}>
      <legend className="px-1 text-sm font-bold" style={{ color: "var(--color-brand-green)" }}>{title}</legend>
      <div>
        <label htmlFor={`${id}-nama`} className="mb-1.5 block text-sm font-semibold">Nama Penuh Pemohon <span aria-hidden="true">*</span></label>
        <input
          id={`${id}-nama`}
          name={`${id}-nama`}
          type="text"
          value={person.nama}
          onChange={(event) => onChange("nama", event.target.value)}
          autoComplete={id === "pemohon" ? "name" : "off"}
          minLength={2}
          maxLength={100}
          className="form-input w-full"
          required={requiredName}
        />
      </div>
      <div>
        <label htmlFor={`${id}-ic`} className="mb-1.5 block text-sm font-semibold">No. Kad Pengenalan</label>
        <input
          id={`${id}-ic`}
          name={`${id}-ic`}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={person.ic}
          onChange={(event) => onChange("ic", formatIC(event.target.value))}
          placeholder="000000-00-0000"
          maxLength={14}
          className="form-input w-full"
        />
      </div>
    </fieldset>
  );
}

export function PerbekasApplicationModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [pemohon, setPemohon] = useState<PersonDraft>({ nama: "", ic: "" });
  const [organisasiAhli, setOrganisasiAhli] = useState<"PERBEKAS" | "PEJASMA" | "">("");
  const [noAhli, setNoAhli] = useState("");
  const [telefon, setTelefon] = useState("");
  const [alamat, setAlamat] = useState("");
  const [daerah, setDaerah] = useState("");
  const [poskod, setPoskod] = useState("");
  const [negeri, setNegeri] = useState("");
  const [namaWaris, setNamaWaris] = useState("");
  const [telefonWaris, setTelefonWaris] = useState("");
  const [hubunganWaris, setHubunganWaris] = useState("");
  const [daftarPasangan, setDaftarPasangan] = useState(false);
  const [pasangan, setPasangan] = useState<PersonDraft>({ nama: "", ic: "" });
  const [anak, setAnak] = useState<ChildDraft[]>([]);
  const [persetujuan, setPersetujuan] = useState(false);
  const [status, setStatus] = useState<SubmissionStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [applicationId, setApplicationId] = useState("");
  const [accountCopyStatus, setAccountCopyStatus] = useState<"idle" | "copied" | "error">("idle");
  const statusRef = useRef(status);
  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const resetForm = useCallback(() => {
    setPemohon({ nama: "", ic: "" });
    setOrganisasiAhli("");
    setNoAhli("");
    setTelefon("");
    setAlamat("");
    setDaerah("");
    setPoskod("");
    setNegeri("");
    setNamaWaris("");
    setTelefonWaris("");
    setHubunganWaris("");
    setDaftarPasangan(false);
    setPasangan({ nama: "", ic: "" });
    setAnak([]);
    setPersetujuan(false);
    setStatus("idle");
    setErrorMessage("");
    setApplicationId("");
    setAccountCopyStatus("idle");
  }, []);

  const closeForm = useCallback(() => {
    resetForm();
    onClose();
  }, [onClose, resetForm]);

  const bilanganPeserta = 1 + Number(daftarPasangan) + anak.length;
  const jumlahYuran = bilanganPeserta * PERBEKAS_ANNUAL_FEE_PER_PERSON;

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && statusRef.current !== "loading") {
        closeForm();
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]):not([tabindex="-1"]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable?.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const focusFrame = window.requestAnimationFrame(() => {
      dialogRef.current?.querySelector<HTMLElement>("input:not([type=checkbox])")?.focus();
    });
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeForm, isOpen]);

  useEffect(() => {
    if (status !== "success") return;
    const timer = window.setTimeout(closeForm, 5000);
    return () => window.clearTimeout(timer);
  }, [closeForm, status]);

  function updatePerson(
    current: PersonDraft,
    setCurrent: (next: PersonDraft) => void,
    field: keyof PersonDraft,
    value: string,
  ) {
    setCurrent({ ...current, [field]: value });
  }

  function updateChild(id: string, field: keyof PersonDraft, value: string) {
    setAnak((current) =>
      current.map((child) => child.id === id ? { ...child, [field]: value } : child),
    );
  }

  function addChild() {
    setAnak((current) => [...current, { id: crypto.randomUUID(), nama: "", ic: "" }]);
  }

  async function copyAccountNumber() {
    try {
      await navigator.clipboard.writeText("562777204081");
      setAccountCopyStatus("copied");
      window.setTimeout(() => setAccountCopyStatus("idle"), 2000);
    } catch {
      setAccountCopyStatus("error");
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!persetujuan) {
      setErrorMessage("Sila sahkan maklumat sebelum menghantar permohonan.");
      return;
    }

    setErrorMessage("");
    setStatus("loading");

    try {
      const response = await fetch("/perbekas/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: pemohon.nama,
          ic: pemohon.ic,
          organisasiAhli,
          noAhli,
          telefon,
          alamat,
          daerah,
          poskod,
          negeri,
          namaWaris,
          telefonWaris,
          hubunganWaris,
          pasangan: daftarPasangan ? pasangan : undefined,
          anak: anak.map(({ nama, ic }) => ({ nama, ic })),
          persetujuan,
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.error || "Permohonan tidak dapat dihantar. Sila cuba lagi.");
      }

      setApplicationId(result.applicationId || "");
      setStatus("success");
    } catch (error) {
      setStatus("error");
      setErrorMessage(error instanceof Error ? error.message : "Permohonan tidak dapat dihantar. Sila cuba lagi.");
    }
  }

  const modalTransition = reduceMotion ? { duration: 0 } : { type: "spring" as const, duration: 0.35, bounce: 0.08 };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-3 sm:p-5">
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-label="Tutup borang permohonan"
            tabIndex={-1}
            className="fixed inset-0 cursor-pointer bg-slate-950/65 backdrop-blur-sm"
            onClick={() => status !== "loading" && closeForm()}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="perbekas-form-title"
            initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 10, scale: 0.98 }}
            transition={modalTransition}
            ref={dialogRef}
            className="relative my-auto flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
          >
            <header className="flex items-start justify-between gap-4 px-5 py-5 text-white sm:px-7" style={{ background: "var(--color-brand-green)" }}>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-white/75">{BRAND.tagline} • RM15 setahun seorang</p>
                <h2 id="perbekas-form-title" className="mt-1 text-xl font-extrabold sm:text-2xl">Borang permohonan</h2>
                <p className="mt-1 text-sm text-white/80">Isi maklumat ahli dan peserta keluarga.</p>
              </div>
              <button
                type="button"
                onClick={closeForm}
                disabled={status === "loading"}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Tutup borang"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </header>

            <div className="overflow-y-auto p-4 sm:p-7">
              {status === "success" ? (
                <div className="py-8 text-center" aria-live="polite">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full" style={{ background: "var(--color-brand-sage-soft)", color: "var(--color-brand-green-light)" }}>
                    <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-2xl font-extrabold" style={{ color: "var(--color-brand-green)" }}>Permohonan diterima</h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed" style={{ color: "var(--color-brand-text-muted)" }}>
                    Permohonan bagi {bilanganPeserta} peserta dengan jumlah yuran tahunan RM{jumlahYuran.toFixed(2)} telah dihantar melalui modul {BRAND.tagline}.
                  </p>
                  {applicationId && <p className="mt-3 text-xs font-semibold" style={{ color: "var(--color-brand-text-muted)" }}>Rujukan: {applicationId}</p>}
                  <p className="mt-5 text-sm" style={{ color: "var(--color-brand-text-muted)" }}>Pihak PERBEKAS akan menghubungi pemohon untuk tindakan lanjut.</p>
                  <button type="button" onClick={closeForm} className="mt-6 min-h-11 rounded-full px-6 py-2.5 text-sm font-bold text-white" style={{ background: "var(--color-brand-green)" }}>
                    Tutup
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <PersonFields
                    id="pemohon"
                    title="Maklumat ahli utama"
                    person={pemohon}
                    onChange={(field, value) => updatePerson(pemohon, setPemohon, field, value)}
                  />

                  <section className="space-y-4 rounded-2xl border bg-white p-4 sm:p-5" style={{ borderColor: "var(--color-brand-border)" }} aria-labelledby="contact-title">
                    <div>
                      <fieldset>
                        <legend className="mb-1.5 text-sm font-semibold">Organisasi keahlian <span aria-hidden="true">*</span></legend>
                        <p className="mb-2 text-xs" style={{ color: "var(--color-brand-text-muted)" }}>Pilih organisasi tempat anda menjadi ahli.</p>
                        <div className="flex flex-row flex-wrap gap-4">
                          {(["PERBEKAS", "PEJASMA"] as const).map((organization) => (
                            <label key={organization} htmlFor={`organisasi-ahli-${organization.toLowerCase()}`} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm font-medium">
                              <input
                                id={`organisasi-ahli-${organization.toLowerCase()}`}
                                type="radio"
                                name="organisasi-ahli"
                                value={organization}
                                checked={organisasiAhli === organization}
                                onChange={() => setOrganisasiAhli(organization)}
                                required
                                className="h-4 w-4 accent-blue-900"
                              />
                              {organization}
                            </label>
                          ))}
                        </div>
                      </fieldset>
                    </div>
                    <div>
                      <label htmlFor="perbekas-no-ahli" className="mb-1.5 block text-sm font-semibold">No. Ahli</label>
                      <input id="perbekas-no-ahli" value={noAhli} onChange={(event) => setNoAhli(event.target.value)} className="form-input w-full" maxLength={50} />
                    </div>
                    <div>
                      <label htmlFor="perbekas-telefon" className="mb-1.5 block text-sm font-semibold">No. Telefon Pemohon <span aria-hidden="true">*</span></label>
                      <input id="perbekas-telefon" type="tel" inputMode="tel" autoComplete="tel" value={telefon} onChange={(event) => setTelefon(event.target.value)} className="form-input w-full" minLength={9} maxLength={16} required />
                    </div>
                    <div>
                      <label htmlFor="perbekas-alamat" className="mb-1.5 block text-sm font-semibold">Alamat Surat Menyurat</label>
                      <textarea id="perbekas-alamat" value={alamat} onChange={(event) => setAlamat(event.target.value)} className="form-input w-full" rows={2} maxLength={300} />
                    </div>
                    <div>
                      <label htmlFor="perbekas-daerah" className="mb-1.5 block text-sm font-semibold">Daerah / Bandar</label>
                      <input
                        id="perbekas-daerah"
                        type="text"
                        value={daerah}
                        onChange={(event) => setDaerah(event.target.value)}
                        className="form-input w-full"
                        maxLength={100}
                        autoComplete="address-level2"
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="perbekas-poskod" className="mb-1.5 block text-sm font-semibold">Poskod</label>
                        <input id="perbekas-poskod" inputMode="numeric" value={poskod} onChange={(event) => setPoskod(event.target.value.replace(/\D/g, "").slice(0, 5))} className="form-input w-full" maxLength={5} autoComplete="postal-code" />
                      </div>
                      <div>
                        <label htmlFor="perbekas-negeri" className="mb-1.5 block text-sm font-semibold">Negeri</label>
                        <select
                          id="perbekas-negeri"
                          value={negeri}
                          onChange={(event) => setNegeri(event.target.value)}
                          className="form-input w-full"
                          autoComplete="address-level1"
                        >
                          <option value="">-- PILIH NEGERI --</option>
                          {MALAYSIAN_STATES.map((state) => (
                            <option key={state} value={state}>{state}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </section>

                  <section
                    aria-labelledby="perbekas-heir-title"
                    className="space-y-4 rounded-2xl border p-4 shadow-sm sm:p-5"
                    style={{ background: "var(--color-brand-sage-soft)", borderColor: "var(--color-brand-border)" }}
                  >
                    <div>
                      <h3 id="perbekas-heir-title" className="text-xs font-black uppercase tracking-wider" style={{ color: "var(--color-brand-green)" }}>
                        Waris di kalangan keluarga (selain pasangan)
                      </h3>
                      <p className="mt-1 text-xs font-medium text-slate-600">
                        Akan dihubungi sekiranya berlaku kematian.
                      </p>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="perbekas-nama-waris" className="mb-1.5 block text-sm font-semibold">Nama waris</label>
                        <input
                          id="perbekas-nama-waris"
                          type="text"
                          value={namaWaris}
                          onChange={(event) => setNamaWaris(event.target.value.toUpperCase())}
                          placeholder="Nama penuh waris"
                          className="form-input w-full"
                          autoComplete="off"
                          maxLength={100}
                        />
                      </div>
                      <div>
                        <label htmlFor="perbekas-telefon-waris" className="mb-1.5 block text-sm font-semibold">No. tel. waris</label>
                        <input
                          id="perbekas-telefon-waris"
                          type="tel"
                          inputMode="tel"
                          value={telefonWaris}
                          onChange={(event) => setTelefonWaris(event.target.value)}
                          placeholder="01X-XXX XXXX"
                          className="form-input w-full"
                          autoComplete="off"
                          maxLength={20}
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="perbekas-hubungan-waris" className="mb-1.5 block text-sm font-semibold">Hubungan waris</label>
                      <select
                        id="perbekas-hubungan-waris"
                        value={hubunganWaris}
                        onChange={(event) => setHubunganWaris(event.target.value)}
                        className="form-input w-full"
                      >
                        <option value="">Pilih hubungan</option>
                        {HUBUNGAN_OPTIONS.map((relationship) => (
                          <option key={relationship} value={relationship}>{relationship}</option>
                        ))}
                      </select>
                    </div>
                  </section>

                  <section
                    aria-labelledby="perbekas-spouse-title"
                    className="space-y-4 rounded-2xl border p-4 sm:p-5"
                    style={{ borderColor: "var(--color-brand-border)", background: "var(--color-brand-sage-soft)" }}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h3 id="perbekas-spouse-title" className="text-sm font-bold" style={{ color: "var(--color-brand-green)" }}>Pasangan Pemohon</h3>
                        <p className="mt-1 text-xs" style={{ color: "var(--color-brand-text-muted)" }}>Maksimum seorang pasangan.</p>
                      </div>
                      {!daftarPasangan && (
                        <button
                          type="button"
                          onClick={() => setDaftarPasangan(true)}
                          className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full border px-4 py-2 text-sm font-bold transition-colors hover:bg-sky-50 sm:self-auto"
                          style={{ borderColor: "var(--color-brand-green)", color: "var(--color-brand-green)" }}
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                          Tambah pasangan
                        </button>
                      )}
                    </div>
                    {daftarPasangan && (
                      <div className="relative rounded-2xl bg-slate-50 p-3 sm:p-4">
                        <button
                          type="button"
                          onClick={() => {
                            setDaftarPasangan(false);
                            setPasangan({ nama: "", ic: "" });
                          }}
                          className="mb-3 inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                          aria-label="Buang maklumat pasangan"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                          Buang pasangan
                        </button>
                        <PersonFields
                          id="pasangan"
                          title="Maklumat pasangan"
                          person={pasangan}
                          onChange={(field, value) => updatePerson(pasangan, setPasangan, field, value)}
                        />
                      </div>
                    )}
                  </section>

                  <section className="space-y-4 rounded-2xl border p-4 sm:p-5" style={{ borderColor: "var(--color-brand-border)" }}>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h3 className="text-sm font-bold" style={{ color: "var(--color-brand-green)" }}>Anak-anak Pemohon</h3>
                        <p className="mt-1 text-xs" style={{ color: "var(--color-brand-text-muted)" }}>Bilangan tidak dihadkan; tiada had umur.</p>
                      </div>
                      <button
                        type="button"
                        onClick={addChild}
                        className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full border px-4 py-2 text-sm font-bold transition-colors hover:bg-sky-50 sm:self-auto"
                        style={{ borderColor: "var(--color-brand-green)", color: "var(--color-brand-green)" }}
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Tambah anak
                      </button>
                    </div>
                    {anak.length > 0 && (
                      <div className="space-y-4">
                        {anak.map((child, index) => (
                          <div key={child.id} className="relative rounded-2xl bg-slate-50 p-3 sm:p-4">
                            <button
                              type="button"
                              onClick={() => setAnak((current) => current.filter((item) => item.id !== child.id))}
                              className="mb-3 inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                              aria-label={`Buang maklumat anak ${index + 1}`}
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                              Buang anak {index + 1}
                            </button>
                            <PersonFields
                              id={`anak-${child.id}`}
                              title={`Maklumat anak ${index + 1}`}
                              person={child}
                              onChange={(field, value) => updateChild(child.id, field, value)}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  <section
                    aria-labelledby="perbekas-payment-title"
                    className="overflow-hidden rounded-2xl border-2 shadow-sm"
                    style={{
                      borderColor: "var(--color-brand-border)",
                      background: "linear-gradient(135deg, #f0fdf4 0%, #fefce8 100%)",
                    }}
                  >
                    <div className="border-b px-5 pb-3 pt-4" style={{ borderColor: "var(--color-brand-border)" }}>
                      <h3 id="perbekas-payment-title" className="text-xs font-black uppercase tracking-wider" style={{ color: "var(--color-brand-green)" }}>
                        Maklumat pembayaran
                      </h3>
                      <p className="mt-1 text-xs font-medium text-slate-600">
                        Sila buat bayaran ke akaun berikut sebelum menghantar slip.
                      </p>
                    </div>
                    <div className="flex flex-col items-center gap-4 px-4 py-5 sm:px-5">
                      <div className="flex flex-col items-center gap-2">
                        <div className="overflow-hidden rounded-2xl border-4 bg-white p-1 shadow-md" style={{ borderColor: "var(--color-brand-green)" }}>
                          <Image
                            src="/perbekas/images/albarzah-qr.jpeg"
                            alt="QR pembayaran Maybank"
                            width={430}
                            height={442}
                            className="h-48 w-48 rounded-xl object-contain sm:h-52 sm:w-52"
                          />
                        </div>
                        <a
                          href="/perbekas/images/albarzah-qr.jpeg"
                          download="perbekas-qr-pembayaran.jpeg"
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-black uppercase tracking-wider transition-shadow hover:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                          style={{
                            borderColor: "var(--color-brand-green)",
                            color: "var(--color-brand-green)",
                            background: "var(--color-brand-sage-soft)",
                          }}
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          Muat turun QR
                        </a>
                      </div>

                      <div className="space-y-1 text-center">
                        <span className="inline-flex rounded-full px-4 py-1.5 text-xs font-black uppercase tracking-wider text-white shadow-sm" style={{ background: "var(--color-brand-green)" }}>
                          Maybank
                        </span>
                        <button
                          type="button"
                          onClick={copyAccountNumber}
                          className="mt-1 flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-2xl font-black tracking-widest text-slate-800 transition-colors hover:text-blue-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                          title="Klik untuk salin nombor akaun"
                          aria-label="Salin nombor akaun Maybank 562777204081"
                        >
                          <span>562777204081</span>
                          {accountCopyStatus === "copied" ? (
                            <Check className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                          ) : (
                            <Copy className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                          )}
                        </button>
                        {accountCopyStatus === "copied" && <p role="status" className="text-xs font-bold text-emerald-700">Disalin!</p>}
                        {accountCopyStatus === "error" && <p role="alert" className="text-xs font-bold text-red-700">Tidak dapat menyalin. Sila salin nombor akaun secara manual.</p>}
                        <p className="text-sm font-bold uppercase tracking-wide text-slate-700">Albarzah Enterprise</p>
                      </div>
                    </div>
                  </section>

                  <section aria-labelledby="perbekas-slip-title" className="space-y-4 rounded-2xl border-2 bg-white p-4 shadow-sm sm:p-5" style={{ borderColor: "var(--color-brand-border)" }}>
                    <div>
                      <h3 id="perbekas-slip-title" className="text-xs font-black uppercase tracking-wider" style={{ color: "var(--color-brand-green)" }}>
                        Hantar slip bayaran
                      </h3>
                      <p className="mt-1 text-xs font-medium text-slate-600">
                        Sila hantar bukti pembayaran ke nombor berikut:
                      </p>
                    </div>
                    <div className="space-y-2">
                      {[
                        { label: "Talian 1", number: "017-338 3884" },
                        { label: "Talian 2", number: "012-600 3884" },
                        { label: "Talian 3", number: "011-5550 3884" },
                      ].map(({ label, number }) => {
                        const waNumber = `60${number.replace(/\D/g, "").slice(1)}`;
                        const waMessage = encodeURIComponent("Salam PERBEKAS, saya ingin menghantar slip bayaran.");
                        return (
                          <a
                            key={label}
                            href={`https://wa.me/${waNumber}?text=${waMessage}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex min-h-12 w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 transition-shadow hover:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                            style={{ borderColor: "var(--color-brand-border)", background: "var(--color-brand-sage-soft)" }}
                          >
                            <span className="flex items-center gap-2">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white" style={{ background: "var(--color-brand-green)" }}>
                                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                              </span>
                              <span>
                                <span className="block text-[10px] font-bold uppercase tracking-wide text-slate-500">{label}</span>
                                <span className="block text-sm font-black text-slate-800">{number}</span>
                              </span>
                            </span>
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full" style={{ background: "#25D366" }} aria-label="WhatsApp">
                              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                                <path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.554 4.116 1.523 5.845L.057 23.617a.75.75 0 0 0 .92.92l5.824-1.473A11.954 11.954 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 0 1-4.943-1.334l-.354-.21-3.668.928.957-3.595-.23-.368A9.818 9.818 0 1 1 12 21.818z" />
                              </svg>
                            </span>
                          </a>
                        );
                      })}
                    </div>
                  </section>

                  <div className="rounded-2xl p-4 sm:p-5" style={{ background: "var(--color-brand-green)", color: "#fff" }}>
                    <div className="flex items-center gap-2 text-sm font-bold text-white/85">
                      <UsersRound className="h-4 w-4" aria-hidden="true" />
                      Ringkasan yuran tahunan
                    </div>
                    <div className="mt-3 flex items-end justify-between gap-4">
                      <p className="text-sm text-white/80">{bilanganPeserta} peserta × RM15 seorang</p>
                      <p className="text-2xl font-extrabold tabular-nums">RM{jumlahYuran.toFixed(2)}</p>
                    </div>
                  </div>

                  <label className="flex items-start gap-3 rounded-xl p-1 text-sm leading-relaxed" style={{ color: "var(--color-brand-text)" }}>
                    <input
                      type="checkbox"
                      checked={persetujuan}
                      onChange={(event) => setPersetujuan(event.target.checked)}
                      className="mt-1 h-4 w-4 accent-blue-900"
                      required
                    />
                    <span>Saya mengesahkan maklumat permohonan ini adalah benar dan bersetuju pihak PERBEKAS menghubungi saya berkenaan permohonan ini.</span>
                  </label>

                  {status === "error" && (
                    <p role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{errorMessage}</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-extrabold uppercase tracking-wide text-white transition-colors hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                    style={{ background: "var(--color-brand-green)" }}
                  >
                    {status === "loading" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                    {status === "loading" ? "Menghantar permohonan…" : "Hantar permohonan"}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
