"use client";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { X, Save, Loader2 } from "lucide-react";
import type { Submission } from "@/lib/types";
import {
  calculateAgeFromIC,
  formatIC,
  formatPhone,
  getKohasilSalaryDeductionData,
  type KohasilSalaryDeductionData,
} from "@/lib/utils";
import { useDialogAccessibility } from "@/lib/use-dialog-accessibility";
import { HUBUNGAN_WARIS_OPTIONS } from "@sakinah/api-types";

interface EditModalProps {
  submission: Submission;
  onClose: () => void;
  onSaved: () => void;
  /** Pass moduleSlug so the modal can show Al-Barzah-specific fields */
  moduleSlug?: string;
}

// ─── tiny helpers ────────────────────────────────────────────────────────────
function Label({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="form-label">
      {children}
    </label>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="form-field">
      <span className="form-label">{label}</span>
      {children}
    </label>
  );
}

// ─── component ───────────────────────────────────────────────────────────────
export function EditModal({ submission, onClose, onSaved, moduleSlug }: EditModalProps) {
  const isAlbarzah = moduleSlug === "albarzah";
  const isPerbekas = moduleSlug === "perbekas";
  const isAnnualMemberModule = isAlbarzah || isPerbekas;
  const isBumijez = moduleSlug === "bumijez";
  const isKohasil = moduleSlug === "kohasil";
  const reduceMotion = useReducedMotion();
  const dialogRef = useDialogAccessibility(true, onClose);

  const [status, setStatus] = useState<Submission["status"]>(submission.status || "terima");
  const isTempohDisabled = status === "baru";
  const [notes, setNotes] = useState<string>(submission.notes || "");

  // Parse "DD/MM/YYYY - DD/MM/YYYY" → [start, end] where end may be ""
  function parseTempoh(raw?: string): [string, string] {
    if (!raw) return ["", ""];
    const parts = raw.split(" - ").map((s) => s.trim());
    return [parts[0] || "", parts[1] || ""];
  }
  // "DD/MM/YYYY" → "YYYY-MM-DD" for <input type="date">
  function toInputDate(dmy: string): string {
    if (!dmy) return "";
    const [d, m, y] = dmy.split("/");
    if (!d || !m || !y) return "";
    return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }
  function addMonths(ymd: string, months: number): string {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
    if (!match) return "";
    const [, yearText, monthText, dayText] = match;
    const targetMonth = new Date(Date.UTC(Number(yearText), Number(monthText) - 1 + months, 1));
    const year = targetMonth.getUTCFullYear();
    const month = targetMonth.getUTCMonth();
    const day = Math.min(
      Number(dayText),
      new Date(Date.UTC(year, month + 1, 0)).getUTCDate(),
    );
    return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }
  function addOneMonth(ymd: string): string {
    return addMonths(ymd, 1);
  }
  function addOneYear(ymd: string): string {
    return addMonths(ymd, 12);
  }
  // "YYYY-MM-DD" → "DD/MM/YYYY"
  function fromInputDate(ymd: string): string {
    if (!ymd) return "";
    const [y, m, d] = ymd.split("-");
    if (!y || !m || !d) return "";
    return `${d}/${m}/${y}`;
  }
  // Combine start + optional end back into stored string
  function buildTempoh(start: string, end: string): string | null {
    if (!start) return null;
    return end ? `${start} - ${end}` : start;
  }

  const initialDaftarDate = isAlbarzah
    ? toInputDate(submission.form_data?.tarikh_mohon || "")
    : isPerbekas
      ? toInputDate(submission.form_data?.tarikh_daftar || "")
      : "";
  const initialTkStart =
    toInputDate(parseTempoh(submission.tempoh_keahlian)[0]) || initialDaftarDate;
  const initialManfaatStart = isPerbekas ? initialDaftarDate : addOneMonth(initialDaftarDate);
  const [tkStart, setTkStart] = useState<string>(() => initialTkStart);
  const [tkEnd, setTkEnd] = useState<string>(
    () => toInputDate(parseTempoh(submission.tempoh_keahlian)[1]) || (isAnnualMemberModule ? addOneYear(initialTkStart) : ""),
  );
  const [tmStart, setTmStart] = useState<string>(
    () => toInputDate(parseTempoh(submission.tempoh_manfaat)[0]) || initialManfaatStart,
  );
  const [tmEnd, setTmEnd] = useState<string>(
    () => toInputDate(parseTempoh(submission.tempoh_manfaat)[1]) || (isAnnualMemberModule ? addOneYear(initialTkStart) : ""),
  );
  const [formData, setFormData] = useState<Record<string, any>>(() => {
    const rawFd = { ...(submission.form_data || {}) };
    if (!rawFd.umur || rawFd.umur === "-" || rawFd.umur === "—") {
      const computed = calculateAgeFromIC(rawFd.no_kp || rawFd.ic);
      if (computed) rawFd.umur = computed;
    }
    return rawFd;
  });
  const kohasilSalaryData = getKohasilSalaryDeductionData(formData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleFieldChange(key: string, value: any) {
    setFormData((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "no_kp") {
        const computed = calculateAgeFromIC(value);
        if (
          computed &&
          (!prev.umur || prev.umur === "-" || prev.umur === "—" ||
            prev.umur === calculateAgeFromIC(prev.no_kp))
        ) {
          next.umur = computed;
        }
      }
      return next;
    });
  }

  function handleKohasilSalaryFieldChange(key: keyof KohasilSalaryDeductionData, value: string) {
    setFormData((prev) => {
      const currentAuthorization = prev.receiptData?.salaryDeductionAuthorization;
      const authorization = {
        ...(currentAuthorization && typeof currentAuthorization === "object" ? currentAuthorization : {}),
        ...(prev.potonganGaji && typeof prev.potonganGaji === "object" ? prev.potonganGaji : {}),
        [key]: value,
      };
      const next: typeof prev = { ...prev, potonganGaji: authorization };

      if (prev.receiptData && typeof prev.receiptData === "object") {
        next.receiptData = {
          ...prev.receiptData,
          salaryDeductionAuthorization: authorization,
        };
      }

      return next;
    });
  }

  function handleDaftarDateChange(value: string) {
    handleFieldChange(isPerbekas ? "tarikh_daftar" : "tarikh_mohon", fromInputDate(value));
    setTkStart(value);
    setTmStart(isPerbekas ? value : addOneMonth(value));
    if (isAnnualMemberModule) {
      const endDate = addOneYear(value);
      setTkEnd(endDate);
      setTmEnd(endDate);
    }
  }

  function handleTkStartChange(value: string) {
    setTkStart(value);
    if (isAnnualMemberModule) {
      const endDate = addOneYear(value);
      setTkEnd(endDate);
      setTmEnd(endDate);
      if (isPerbekas) setTmStart(value);
    }
  }

  function fd(key: string, fallback = "") {
    return formData[key] ?? fallback;
  }

  function inp(id: string, key: string, placeholder = "") {
    return (
      <input
        id={id}
        type="text"
        value={fd(key)}
        onChange={(e) => handleFieldChange(key, e.target.value)}
        placeholder={placeholder}
        className="form-input"
      />
    );
  }

  /** Phone input: displays formatted (xxx-xxxxxxxx), stores raw digits */
  function phoneInp(id: string, key: string) {
    const raw = fd(key);
    return (
      <input
        id={id}
        type="text"
        inputMode="numeric"
        value={formatPhone(raw) === "\u2014" ? raw : formatPhone(raw)}
        onChange={(e) => {
          const d = e.target.value.replace(/\D/g, "").slice(0, 11);
          handleFieldChange(key, d);
        }}
        placeholder="e.g. 012-3456789"
        maxLength={14}
        className="form-input"
      />
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/admin/api/submissions/${submission.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          notes,
          tempoh_keahlian: buildTempoh(fromInputDate(tkStart), fromInputDate(tkEnd)),
          tempoh_manfaat: buildTempoh(fromInputDate(tmStart), fromInputDate(tmEnd)),
          submitted_by: formData.nama || submission.submitted_by,
          form_data: formData,
        }),
      });

      if (!response.ok) {
        const resJson = await response.json();
        throw new Error(resJson.error || "Failed to update record");
      }

      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        backgroundColor: "rgba(0, 0, 0, 0.75)",
        backdropFilter: "blur(6px)",
      }}
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-modal-title"
        tabIndex={-1}
        initial={reduceMotion ? false : { opacity: 0, scale: 0.98, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={reduceMotion ? undefined : { opacity: 0, scale: 0.98, y: 8 }}
        transition={reduceMotion ? { duration: 0 } : { duration: 0.18 }}
        className="glass-card"
        style={{
          width: "100%",
          maxWidth: 680,
          maxHeight: "90vh",
          overflowY: "auto",
          padding: "1.75rem",
          display: "flex",
          flexDirection: "column",
          gap: "1.5rem",
          borderRadius: "var(--radius-xl)",
          border: "1px solid var(--color-admin-border-bright)",
        }}
      >
        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h3 id="edit-modal-title" style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--color-admin-text)" }}>
              Edit Registration Entry
            </h3>
            <p style={{ fontSize: "0.8125rem", color: "var(--color-admin-text-muted)", marginTop: 2 }}>
              ID: <code style={{ color: "var(--color-admin-primary)", fontSize: "0.75rem" }}>{submission.id}</code>
            </p>
          </div>
          <button
            id="close-edit-modal"
            onClick={onClose}
            className="btn-ghost"
            style={{ width: 44, minWidth: 44, height: 44, justifyContent: "center", padding: 0 }}
            aria-label="Close modal"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {error && (
          <div className="badge-danger" role="alert" style={{ padding: "0.75rem", borderRadius: "var(--radius-md)" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>

          {/* ── Section: Status & Dates ──────────────────────────────────── */}
          <SectionTitle>Status & Dates</SectionTitle>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <Field label="Processing Status">
              <select
                id="submission-status-select"
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="form-input"
              >
                <option value="baru">Baru</option>
                <option value="terima">Terima</option>
                <option value="tangguh">Tangguh</option>
                <option value="proses">Proses</option>
                <option value="aktif">Aktif</option>
                <option value="tamat">Tamat</option>
                <option value="tak layak">Tak Layak</option>
                <option value="lebih umur">Lebih Umur</option>
                <option value="meninggal">Meninggal</option>
              </select>
            </Field>



            {/* Tarikh Daftar is set when the form was submitted */}
            <Field label={isPerbekas ? "Tarikh Daftar" : "Mohon"}>
              <input
                id="form-input-tarikh_daftar"
                // type="text"
                type="date"
                // value={fd("tarikh_daftar")}
                value={toInputDate(fd("tarikh_daftar"))}
                // readOnly
                onChange={(e) => isPerbekas
                  ? handleDaftarDateChange(e.target.value)
                  : handleFieldChange("tarikh_daftar", fromInputDate(e.target.value))}
                className="form-input"
              // style={{ opacity: 0.5, cursor: "not-allowed" }}
              // style={{ opacity: 0.5 }}
              />
            </Field>

            {/* Al-Barzah only: Mohon calendar date picker */}
            {isAlbarzah && (
              <Field label="Daftar">
                <input
                  id="form-input-tarikh_mohon"
                  type="date"
                  value={toInputDate(fd("tarikh_mohon"))}
                  onChange={(e) => handleDaftarDateChange(e.target.value)}
                  className="form-input"
                />
              </Field>
            )}
          </div>

          {/* ── Section: Tempoh ──────────────────────────────────────────── */}

          <SectionTitle>Tempoh Keahlian &amp; Manfaat</SectionTitle>

          {/* Tempoh Keahlian */}
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: "0.5rem", alignItems: "center" }}>
              <div>
                <Label htmlFor="form-input-tk-start">Tempoh Keahlian Mula</Label>
                <input
                  id="form-input-tk-start"
                  type="date"
                  value={tkStart}
                  onChange={(e) => handleTkStartChange(e.target.value)}
                  className="form-input"
                  disabled={isTempohDisabled}
                  style={{ opacity: isTempohDisabled ? 0.4 : 1, cursor: isTempohDisabled ? "not-allowed" : undefined }}
                />
              </div>
              <span style={{ color: "var(--color-admin-text-muted)", fontSize: "0.75rem", whiteSpace: "nowrap" }}>hingga</span>
              <div style={{ position: "relative" }}>
                <Label htmlFor="form-input-tk-end">Tempoh Keahlian Tamat</Label>
                <input
                  id="form-input-tk-end"
                  type="date"
                  value={tkEnd}
                  min={tkStart || undefined}
                  onChange={(e) => setTkEnd(e.target.value)}
                  className="form-input"
                  placeholder={isAlbarzah ? "Tiada tarikh tamat" : "Hingga Tamat Perkhidmatan"}
                  disabled={isTempohDisabled}
                  style={{ opacity: isTempohDisabled ? 0.4 : 1, cursor: isTempohDisabled ? "not-allowed" : undefined }}
                />
                {tkEnd && !isTempohDisabled && (
                  <button
                    type="button"
                    onClick={() => setTkEnd("")}
                    title="Kosongkan tarikh tamat"
                    style={{
                      position: "absolute", right: "0.5rem", top: "50%",
                      transform: "translateY(-50%)", background: "none",
                      border: "none", cursor: "pointer", fontSize: "0.75rem",
                      color: "var(--color-admin-text-muted)", lineHeight: 1,
                    }}
                  >✕</button>
                )}
              </div>
            </div>
            {tkStart && (
              <p style={{ marginTop: 4, fontSize: "0.7rem", color: "var(--color-admin-text-muted)" }}>
                {fromInputDate(tkStart)}{tkEnd ? ` - ${fromInputDate(tkEnd)}` : isAlbarzah ? " (tiada tarikh tamat)" : " - Hingga Tamat Perkhidmatan"}
              </p>
            )}
          </div>

          {/* Tempoh Manfaat */}
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: "0.5rem", alignItems: "center" }}>
              <div>
                <Label htmlFor="form-input-tm-start">Tempoh Manfaat Mula</Label>
                <input
                  id="form-input-tm-start"
                  type="date"
                  value={tmStart}
                  onChange={(e) => setTmStart(e.target.value)}
                  className="form-input"
                  disabled={isTempohDisabled}
                  style={{ opacity: isTempohDisabled ? 0.4 : 1, cursor: isTempohDisabled ? "not-allowed" : undefined }}
                />
              </div>
              <span style={{ color: "var(--color-admin-text-muted)", fontSize: "0.75rem", whiteSpace: "nowrap" }}>hingga</span>
              <div style={{ position: "relative" }}>
                <Label htmlFor="form-input-tm-end">Tempoh Manfaat Tamat</Label>
                <input
                  id="form-input-tm-end"
                  type="date"
                  value={tmEnd}
                  min={tmStart || undefined}
                  onChange={(e) => setTmEnd(e.target.value)}
                  className="form-input"
                  placeholder="Tiada tarikh tamat"
                  disabled={isTempohDisabled}
                  style={{ opacity: isTempohDisabled ? 0.4 : 1, cursor: isTempohDisabled ? "not-allowed" : undefined }}
                />
                {tmEnd && !isTempohDisabled && (
                  <button
                    type="button"
                    onClick={() => setTmEnd("")}
                    title="Kosongkan tarikh tamat"
                    style={{
                      position: "absolute", right: "0.5rem", top: "50%",
                      transform: "translateY(-50%)", background: "none",
                      border: "none", cursor: "pointer", fontSize: "0.75rem",
                      color: "var(--color-admin-text-muted)", lineHeight: 1,
                    }}
                  >✕</button>
                )}
              </div>
            </div>
            {tmStart && (
              <p style={{ marginTop: 4, fontSize: "0.7rem", color: "var(--color-admin-text-muted)" }}>
                {fromInputDate(tmStart)}{tmEnd ? ` - ${fromInputDate(tmEnd)}` : " (tiada tarikh tamat)"}
              </p>
            )}
          </div>

          {/* ── Section: Personal Info ───────────────────────────────────── */}
          <SectionTitle>Maklumat Peribadi</SectionTitle>

          {/* Nama */}
          <Field label="Nama">
            <input
              id="form-input-nama"
              type="text"
              value={fd("nama") || submission.submitted_by || ""}
              onChange={(e) => handleFieldChange("nama", e.target.value)}
              className="form-input"
              required
            />
          </Field>

          {/* No KP + Umur */}
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "0.75rem" }}>
            <Field label="No KP">
              <input
                id="form-input-no_kp"
                type="text"
                inputMode="numeric"
                value={formatIC(fd("no_kp")) === "\u2014" ? fd("no_kp") : formatIC(fd("no_kp"))}
                onChange={(e) => {
                  // strip hyphens before storing so raw digits are saved
                  const raw = e.target.value.replace(/[^\d]/g, "").slice(0, 12);
                  handleFieldChange("no_kp", raw);
                }}
                placeholder="e.g. 870654-03-2121"
                maxLength={14}
                className="form-input"
              />
            </Field>
            <Field label="Umur">
              <input
                id="form-input-umur"
                type="text"
                value={fd("umur")}
                onChange={(e) => handleFieldChange("umur", e.target.value)}
                className="form-input"
              />
            </Field>
          </div>

          {/* No Telefon + Pakej */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <Field label="No Telefon">
              {phoneInp("form-input-no_telefon", "no_telefon")}
            </Field>
            <Field label="Pakej">
              {isPerbekas ? (
                <input
                  id="form-input-pakej"
                  type="text"
                  value={fd("pakej", "PERBEKAS RM15 SETAHUN")}
                  readOnly
                  aria-readonly="true"
                  className="form-input"
                />
              ) : (
                inp("form-input-pakej", "pakej", "e.g. KELUARGA 20")
              )}
            </Field>
          </div>

          {/* Generic-only: Kategori + No Ahli/Anggota + Utama */}
          {!isAlbarzah && (
            <>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem" }}>
                <Field label="Kategori">
                  <select
                    id="kategori-select"
                    value={(() => {
                      const raw = (fd("kategori") || "AHLI").toUpperCase();
                      const match = raw.match(/^TAMBAHAN\s*\((.+)\)$/);
                      return match ? match[1].trim() : raw;
                    })()}
                    onChange={(e) => handleFieldChange("kategori", e.target.value)}
                    className="form-input"
                  >
                    <option value="AHLI">AHLI</option>
                    <option value="PASANGAN">PASANGAN</option>
                    <option value="ANAK">ANAK</option>
                    <option value="IBU">IBU</option>
                    <option value="BAPA">BAPA</option>
                    <option value="IBU MERTUA">IBU MERTUA</option>
                    <option value="BAPA MERTUA">BAPA MERTUA</option>
                    <option value="ANAK (PAKEJ SENDIRI)">ANAK (PAKEJ SENDIRI)</option>
                    <option value="ADIK">ADIK</option>
                    <option value="KAKAK">KAKAK</option>
                    <option value="ABANG">ABANG</option>
                    <option value="BAPA SAUDARA">BAPA SAUDARA</option>
                    <option value="IBU SAUDARA">IBU SAUDARA</option>
                  </select>
                </Field>

                <Field label={isKohasil ? "No Ahli KOHASiL" : "No Ahli / Anggota"}>
                  {inp("form-input-no_ahli", "no_ahli")}
                </Field>

                <Field label="Bukan Anggota">
                  <select
                    id="form-input-bukan_anggota"
                    value={fd("bukan_anggota")}
                    onChange={(e) => handleFieldChange("bukan_anggota", e.target.value)}
                    className="form-input"
                  >
                    <option value="">ANGGOTA</option>
                    <option value="BUKAN ANGGOTA">BUKAN ANGGOTA</option>
                  </select>
                </Field>
              </div>

              <Field label="Utama (Main Contact Name)">
                {inp("form-input-utama", "utama", "Name of primary registrant")}
              </Field>
            </>
          )}

          {isKohasil && (
            <>
              <SectionTitle>Maklumat Gaji &amp; Akaun Bank</SectionTitle>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <Field label="No. Gaji">
                  <input
                    id="form-input-kohasil-no-gaji"
                    type="text"
                    value={kohasilSalaryData.noGaji}
                    onChange={(e) => handleKohasilSalaryFieldChange("noGaji", e.target.value)}
                    className="form-input"
                  />
                </Field>
                <Field label="Jabatan">
                  <input
                    id="form-input-kohasil-jabatan"
                    type="text"
                    value={kohasilSalaryData.jabatanCawangan}
                    onChange={(e) => handleKohasilSalaryFieldChange("jabatanCawangan", e.target.value)}
                    className="form-input"
                  />
                </Field>
                <Field label="No. Akaun Bank">
                  <input
                    id="form-input-kohasil-no-akaun-bank"
                    type="text"
                    value={kohasilSalaryData.noAkaunBank}
                    onChange={(e) => handleKohasilSalaryFieldChange("noAkaunBank", e.target.value)}
                    className="form-input"
                  />
                </Field>
                <Field label="Nama Bank">
                  <input
                    id="form-input-kohasil-nama-bank"
                    type="text"
                    value={kohasilSalaryData.namaBank}
                    onChange={(e) => handleKohasilSalaryFieldChange("namaBank", e.target.value)}
                    className="form-input"
                  />
                </Field>
              </div>
            </>
          )}

          {/* ── Section: Waris ───────────────────────────────────────────── */}
          <SectionTitle>Maklumat Waris</SectionTitle>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <Field label="Nama Waris">
              {inp("form-input-namaWaris", "namaWaris")}
            </Field>
            <Field label="Tel Waris">
              {phoneInp("form-input-telefonWaris", "telefonWaris")}
            </Field>
          </div>

          {/* Hubungan Waris */}
          {(isAlbarzah || isPerbekas || isBumijez || isKohasil) && (
            <Field label="Hubungan Waris">
              <select
                id="form-input-hubunganWaris"
                required={isKohasil}
                value={fd("hubunganWaris", fd("hubungan_waris"))}
                onChange={(e) => handleFieldChange("hubunganWaris", e.target.value)}
                className="form-input"
              >
                <option value="">Pilih hubungan</option>
                {fd("hubunganWaris", fd("hubungan_waris")) &&
                  !HUBUNGAN_WARIS_OPTIONS.some((option) => option === fd("hubunganWaris", fd("hubungan_waris"))) && (
                    <option value={fd("hubunganWaris", fd("hubungan_waris"))}>
                      {fd("hubunganWaris", fd("hubungan_waris"))}
                    </option>
                  )}
                {HUBUNGAN_WARIS_OPTIONS.map((relationship) => (
                  <option key={relationship} value={relationship}>{relationship}</option>
                ))}
              </select>
            </Field>
          )}

          {/* ── Section: Kawan (Al-Barzah only) ─────────────────────────── */}
          {(isAlbarzah || isBumijez) && (
            <>
              <SectionTitle>Maklumat Kawan Selain Waris</SectionTitle>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <Field label="Nama Kawan">
                  {inp("form-input-namaKawan", "namaKawan")}
                </Field>
                <Field label="No. Tel Kawan">
                  {phoneInp("form-input-telefonKawan", "telefonKawan")}
                </Field>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "0.75rem" }}>
                <Field label="Kategori Kawan">
                  {inp("form-input-jenisKawan", "jenisKawan", "e.g. ANAK, PASANGAN")}
                </Field>
              </div>

              <SectionTitle>Diperkenalkan Oleh</SectionTitle>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <Field label="Nama Diperkenalkan">
                  {inp("form-input-namaPerkenalkan", "namaPerkenalkan")}
                </Field>
                <Field label="Tel Diperkenalkan">
                  {phoneInp("form-input-telefonPerkenalkan", "telefonPerkenalkan")}
                </Field>
              </div>
            </>
          )}

          {/* ── Section: Alamat ──────────────────────────────────────────── */}
          <SectionTitle>Alamat</SectionTitle>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <Field label="Alamat 1">
              {inp("form-input-alamat1", "alamat1")}
            </Field>
            {!isAlbarzah && (
              <Field label="Alamat 2">
                {inp("form-input-alamat2", "alamat2")}
              </Field>
            )}
          </div>

          {/* Al-Barzah has Daerah/Bandar; generic doesn't */}
          <div style={{ display: "grid", gridTemplateColumns: isAlbarzah ? "1fr 1fr 1fr" : "1fr 1fr", gap: "0.75rem" }}>
            <Field label="Poskod">
              <input
                id="form-input-poskod"
                type="text"
                inputMode="numeric"
                value={fd("poskod")}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, "").slice(0, 5);
                  handleFieldChange("poskod", digits);
                }}
                maxLength={5}
                placeholder="e.g. 50600"
                className="form-input"
              />
            </Field>

            {(isAlbarzah || isBumijez) && (
              <Field label="Daerah / Bandar">
                {inp("form-input-daerah", "alamat3", "e.g. Kuala Lumpur")}
              </Field>
            )}

            <Field label="Negeri">
              {inp("form-input-negeri", "negeri")}
            </Field>
          </div>

          {/* ── Section: Admin Notes ─────────────────────────────────────── */}
          <SectionTitle>Admin Notes</SectionTitle>
          <div>
            <textarea
              id="submission-notes-input"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="form-input"
              placeholder="Internal remarks or action log..."
              style={{ resize: "vertical" }}
            />
          </div>

          {/* ── Actions ──────────────────────────────────────────────────── */}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", paddingTop: "0.25rem" }}>
            <button id="cancel-edit-btn" type="button" onClick={onClose} className="btn-ghost">
              Cancel
            </button>
            <button
              id="save-edit-btn"
              type="submit"
              disabled={loading}
              className="btn-primary"
              style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              <span>Save Record Changes</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// ─── Section title divider ────────────────────────────────────────────────────
function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.625rem",
        marginBottom: "-0.25rem",
      }}
    >
      <span
        style={{
          fontSize: "0.6875rem",
          fontWeight: 700,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: "var(--color-admin-primary)",
        }}
      >
        {children}
      </span>
      <div style={{ flex: 1, height: 1, background: "var(--color-admin-border)" }} />
    </div>
  );
}
