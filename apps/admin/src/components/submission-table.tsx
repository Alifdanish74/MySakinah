"use client";
// File: src/components/submission-table.tsx
// Data table for listing module submissions aligned with CONTOH EXCEL JEMPUTAN (1).xlsx

import { useState, useRef, useEffect, useMemo, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Submission } from "@/lib/types";
import {
  getUmurDisplay,
  getAlamatDisplay,
  getPoskodDisplay,
  getNegeriDisplay,
  getKohasilSalaryDeductionData,
  formatIC,
  formatPhone,
} from "@/lib/utils";
import { EditModal } from "./edit-modal";
import { DeleteDialog } from "./delete-dialog";
import { FilterModal, type FilterState, EMPTY_FILTER, countActiveFilters } from "./filter-modal";
import { Pencil, Trash2, ChevronLeft, ChevronRight, Download, FileSpreadsheet, RefreshCw, SlidersHorizontal, X as XIcon, Phone, MessageCircle } from "lucide-react";
import { clsx } from "clsx";
import { useRouter } from "next/navigation";
import { useDialogAccessibility } from "@/lib/use-dialog-accessibility";
import {
  generateReceiptPdf,
  type MemberInfo,
  type ReceiptData,
  type SalaryDeductionAuthorization,
} from "@sakinah/ui/lib/kohasil-receipt";

interface SubmissionTableProps {
  submissions: Submission[];
  canEdit: boolean;
  onRefresh: () => void;
  moduleName?: string;
  moduleSlug?: string;
  loadError?: string | null;
}

const PAGE_SIZE = 20;

// Column definitions: generic modules (KOHASiL, KOPETRO, KRTB, KOTAMAS)
const COLS = [
  { label: "NO", center: true },
  { label: "NAMA", center: false },
  { label: "NO KP", center: false },
  { label: "UMUR", center: true },
  { label: "KATEGORI", center: false },
  { label: "NO AHLI / ANGGOTA", center: false },
  { label: "NO TELEFON", center: false },
  { label: "NAMA WARIS", center: false },
  { label: "TELEFON WARIS", center: false },
  { label: "HUBUNGAN WARIS", center: false },
  { label: "ALAMAT", center: false },
  { label: "POSKOD", center: false },
  { label: "NEGERI", center: false },
  { label: "PAKEJ", center: false },
  { label: "TARIKH DAFTAR", center: false },
  { label: "UTAMA", center: false },
  { label: "TEMPOH KEAHLIAN", center: true },
  { label: "TEMPOH MANFAAT", center: true },
  { label: "STATUS", center: false },
] as const;

const KOHASIL_COLS = [
  ...COLS.slice(0, 5),
  { label: "NO GAJI", center: false },
  { label: "NO AHLI KOHASIL", center: false },
  { label: "JABATAN", center: false },
  { label: "NO AKAUN BANK", center: false },
  { label: "NAMA BANK", center: false },
  ...COLS.slice(6),
] as const;

function isKohasilPrimaryCategory(category: unknown): boolean {
  const normalized = String(category ?? "").trim().toUpperCase();
  return ["AHLI", "BUKAN AHLI", "BUKAN_AHLI", "BUKAN ANGGOTA"].includes(normalized);
}

function isKohasilNonMemberCategory(category: unknown): boolean {
  const normalized = String(category ?? "").trim().toUpperCase();
  return ["BUKAN AHLI", "BUKAN_AHLI", "BUKAN ANGGOTA"].includes(normalized);
}

function csvField(value: unknown): string {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

function csvTextField(value: unknown): string {
  const text = String(value ?? "");
  return text ? csvField(`="${text.replace(/"/g, '""')}"`) : csvField("");
}

// Al-Barzah specific columnsS
const ALBARZAH_COLS = [
  { label: "MOHON", center: false },
  { label: "DAFTAR", center: false },
  { label: "NAMA PEMOHON", center: false },
  { label: "NO KP", center: false },
  { label: "UMUR", center: true },
  { label: "NO TELEFON", center: false },
  { label: "PAKEJ", center: false },
  { label: "NAMA WARIS", center: false },
  { label: "HUBUNGAN", center: false },
  { label: "TEL WARIS", center: false },
  { label: "NAMA KAWAN", center: false },
  { label: "NO TEL KAWAN", center: false },
  { label: "KATEGORI KAWAN", center: false },
  { label: "DIPERKENALKAN OLEH", center: false },
  { label: "NO TEL", center: false },
  { label: "ALAMAT", center: false },
  { label: "POSKOD", center: true },
  { label: "DAERAH/BANDAR", center: false },
  { label: "NEGERI", center: false },
  { label: "TEMPOH KEAHLIAN", center: true },
  { label: "TEMPOH MANFAAT", center: true },
  { label: "STATUS", center: false },
] as const;

const BUMIJEZ_COLS = ALBARZAH_COLS.filter((_, index) => index !== 1).map((column, index) =>
  index === 0 ? { ...column, label: "TARIKH DAFTAR" } : column
);

function PhoneActionDialog({ phone, onClose }: { phone: string; onClose: () => void }) {
  const dialogRef = useDialogAccessibility(true, onClose);
  const digits = phone.replace(/\D/g, "");
  const internationalNumber = digits.startsWith("0") ? `60${digits.slice(1)}` : digits;

  return (
    <div
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        backgroundColor: "rgba(8, 24, 16, 0.48)",
        backdropFilter: "blur(2px)",
      }}
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="phone-action-title"
        tabIndex={-1}
        className="glass-card"
        style={{
          width: "100%",
          maxWidth: 400,
          padding: "1.5rem",
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
          borderRadius: "var(--radius-xl)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
          <div>
            <h3 id="phone-action-title" style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--color-admin-text)" }}>
              Contact {formatPhone(phone)}
            </h3>
            <p style={{ marginTop: 4, fontSize: "0.875rem", color: "var(--color-admin-text-muted)" }}>
              Choose how you would like to contact this person.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-ghost"
            aria-label="Close contact options"
            style={{ width: 44, minWidth: 44, height: 44, justifyContent: "center", padding: 0 }}
          >
            <XIcon size={18} aria-hidden="true" />
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <a
            href={`tel:+${internationalNumber}`}
            onClick={onClose}
            className="btn-primary"
            style={{ minHeight: 44, justifyContent: "center", gap: "0.5rem", textDecoration: "none" }}
          >
            <Phone size={16} aria-hidden="true" />
            Call
          </a>
          <a
            href={`https://wa.me/${internationalNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="btn-ghost"
            style={{ minHeight: 44, justifyContent: "center", gap: "0.5rem" }}
          >
            <MessageCircle size={16} aria-hidden="true" />
            WhatsApp
          </a>
        </div>
      </motion.div>
    </div>
  );
}

function PhoneActionLink({
  phone,
  contactName,
  onSelect,
}: {
  phone: string;
  contactName: string;
  onSelect: (phone: string) => void;
}) {
  const digits = phone.replace(/\D/g, "");
  const displayPhone = formatPhone(phone);

  if (!digits) return <>{displayPhone}</>;

  return (
    <a
      href={`tel:${phone}`}
      onClick={(event) => {
        event.preventDefault();
        onSelect(phone);
      }}
      aria-haspopup="dialog"
      aria-label={`Contact ${contactName} at ${displayPhone}; choose call or WhatsApp`}
      title="Choose call or WhatsApp"
      style={{
        display: "inline-flex",
        alignItems: "center",
        minHeight: 44,
        color: "var(--color-admin-primary)",
        textDecoration: "underline",
        textUnderlineOffset: 3,
        cursor: "pointer",
      }}
    >
      {displayPhone}
    </a>
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isReceiptMember(value: unknown): value is MemberInfo {
  if (!isRecord(value)) return false;

  return (
    typeof value.nama === "string" &&
    typeof value.telefon === "string" &&
    typeof value.ic === "string" &&
    typeof value.alamat1 === "string" &&
    typeof value.alamat2 === "string" &&
    typeof value.alamat3 === "string" &&
    typeof value.negeri === "string" &&
    (value.jenisTanggungan === undefined || typeof value.jenisTanggungan === "string")
  );
}

function isSalaryDeductionAuthorization(value: unknown): value is SalaryDeductionAuthorization {
  if (!isRecord(value)) return false;

  return (
    typeof value.noGaji === "string" &&
    typeof value.jabatanCawangan === "string" &&
    typeof value.noAnggotaKohasil === "string" &&
    typeof value.namaBank === "string" &&
    typeof value.noAkaunBank === "string" &&
    (value.namaBankLain === undefined || typeof value.namaBankLain === "string")
  );
}

function parseReceiptData(value: unknown): ReceiptData | null {
  if (
    !isRecord(value) ||
    typeof value.referenceNumber !== "string" ||
    typeof value.packageName !== "string" ||
    typeof value.packageCategory !== "string" ||
    typeof value.monthlyFee !== "number" ||
    !Number.isFinite(value.monthlyFee) ||
    (value.module !== undefined && value.module !== "kohasil" && value.module !== "albarzah" && value.module !== "bumijez") ||
    (value.contributionDescription !== undefined && typeof value.contributionDescription !== "string") ||
    typeof value.coverage !== "string" ||
    !isReceiptMember(value.ahli) ||
    typeof value.namaWaris !== "string" ||
    typeof value.telefonWaris !== "string" ||
    (value.hubunganWaris !== undefined && typeof value.hubunganWaris !== "string") ||
    typeof value.statusKeahlian !== "string" ||
    !isRecord(value.members) ||
    typeof value.submittedAt !== "string" ||
    typeof value.category !== "string" ||
    (value.salaryDeductionAuthorization !== undefined &&
      !isSalaryDeductionAuthorization(value.salaryDeductionAuthorization))
  ) {
    return null;
  }

  const submittedAt = new Date(value.submittedAt);
  if (Number.isNaN(submittedAt.getTime())) return null;

  const members: Record<string, MemberInfo> = {};
  for (const [key, member] of Object.entries(value.members)) {
    if (!isReceiptMember(member)) return null;
    members[key] = member;
  }

  return {
    module: value.module,
    referenceNumber: value.referenceNumber,
    packageName: value.packageName,
    packageCategory: value.packageCategory,
    monthlyFee: value.monthlyFee,
    contributionDescription: value.contributionDescription,
    coverage: value.coverage,
    ahli: value.ahli,
    namaWaris: value.namaWaris,
    telefonWaris: value.telefonWaris,
    hubunganWaris: value.hubunganWaris,
    statusKeahlian: value.statusKeahlian,
    members,
    submittedAt,
    category: value.category,
    salaryDeductionAuthorization: value.salaryDeductionAuthorization,
  };
}

function getAlbarzahReceiptData(
  submission: Submission,
  module: "albarzah" | "bumijez" = "albarzah",
): ReceiptData | null {
  const formData = submission.form_data || {};
  const savedReceipt = parseReceiptData(formData.receiptData);
  if (savedReceipt) return savedReceipt;

  const stringValue = (...keys: string[]) => {
    for (const key of keys) {
      const value = formData[key];
      if (typeof value === "string" && value.trim()) return value.trim();
    }
    return "";
  };

  const packageName = stringValue("pakej", "packageName", "package_name");
  const packageAmountMatch = packageName.match(/[\d,]+(?:\.\d{1,2})?/);
  const packageAmount = /permata/i.test(packageName)
    ? 1500
    : packageAmountMatch
      ? Number(packageAmountMatch[0].replace(/,/g, ""))
      : Number.NaN;
  const submittedAt = new Date(submission.created_at);
  const nama = stringValue("nama", "name") || submission.submitted_by?.trim() || "";

  if (!nama || !packageName || !Number.isFinite(submittedAt.getTime())) return null;

  const knownPackages: Record<number, { name: string; coverage: string }> = {
    80: { name: "Pakej RM 80.00 Setahun", coverage: "RM 8,000" },
    120: { name: "Pakej RM 120.00 Setahun", coverage: "RM 10,000" },
    180: { name: "Pakej RM 180.00 Setahun", coverage: "RM 17,000" },
    240: { name: "Pakej RM 240.00 Setahun", coverage: "RM 24,000" },
    1500: { name: packageName, coverage: "RM 1,730" },
  };
  const packageDetails = knownPackages[packageAmount];
  const displayPackageName = packageDetails?.name ?? packageName;
  const contributionDescription = packageAmount === 1500
    ? "Yuran pakej: RM 1,500.00 seumur hidup"
    : Number.isFinite(packageAmount)
      ? `Yuran pakej: RM ${packageAmount.toFixed(2)} setahun`
      : `Yuran pakej: ${packageName}`;
  const formattedStatus: Record<Submission["status"], string> = {
    baru: "Permohonan baru",
    terima: "Permohonan diterima",
    tangguh: "Permohonan ditangguhkan",
    proses: "Permohonan dalam proses",
    aktif: "Keahlian aktif",
    tamat: "Keahlian tamat",
    "tak layak": "Permohonan tidak layak",
    "lebih umur": "Melebihi had umur",
    meninggal: "Meninggal dunia",
  };

  return {
    module,
    referenceNumber: `${module.toUpperCase()}-${submittedAt.toISOString().slice(0, 10).replace(/-/g, "")}-${submission.id.slice(0, 8).toUpperCase()}`,
    packageName: displayPackageName,
    packageCategory: "Individu",
    monthlyFee: Number.isFinite(packageAmount) ? packageAmount : 0,
    contributionDescription,
    coverage: stringValue("coverage", "jumlahManfaat", "jumlah_manfaat") || packageDetails?.coverage || "-",
    ahli: {
      nama,
      telefon: stringValue("no_telefon", "telefon", "phone"),
      ic: stringValue("no_kp", "ic", "no_ic"),
      alamat1: stringValue("alamat1", "alamat"),
      alamat2: stringValue("alamat2", "poskod"),
      alamat3: stringValue("alamat3", "daerah"),
      negeri: stringValue("negeri"),
    },
    namaWaris: stringValue("namaWaris", "nama_waris"),
    telefonWaris: stringValue("telefonWaris", "telefon_waris"),
    hubunganWaris: stringValue("hubunganWaris", "hubungan_waris"),
    statusKeahlian: formattedStatus[submission.status],
    members: {},
    submittedAt,
    category: "Individu",
  };
}

export function SubmissionTable({ submissions, canEdit, onRefresh, moduleName, moduleSlug, loadError }: SubmissionTableProps) {
  const router = useRouter();
  const [isRefreshing, startRefreshTransition] = useTransition();
  const isBumijez = moduleSlug === "bumijez";
  const isAlbarzah = moduleSlug === "albarzah" || isBumijez;
  const isKohasil = moduleSlug === "kohasil";
  const showActions = canEdit || isKohasil || isAlbarzah;
  const actionPinStyle = moduleSlug === "albarzah"
    ? {}
    : {
        position: "sticky" as const,
        right: 0,
        zIndex: 1,
        borderLeft: "1px solid var(--color-admin-border)",
        boxShadow: "-6px 0 12px rgba(8, 24, 16, 0.08)",
      };
  const activeCols = isBumijez ? BUMIJEZ_COLS : isAlbarzah ? ALBARZAH_COLS : isKohasil ? KOHASIL_COLS : COLS;
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTER);
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [editingItem, setEditingItem] = useState<Submission | null>(null);
  const [deletingItem, setDeletingItem] = useState<Submission | null>(null);
  const [receiptError, setReceiptError] = useState("");
  const [contactPhone, setContactPhone] = useState<string | null>(null);

  function refreshSubmissions() {
    startRefreshTransition(async () => {
      await onRefresh();
      router.refresh();
    });
  }

  function handleReceiptDownload(submission: Submission) {
    const receiptData = isAlbarzah
      ? getAlbarzahReceiptData(submission, isBumijez ? "bumijez" : "albarzah")
      : parseReceiptData(submission.form_data?.receiptData);
    if (!receiptData) return;

    try {
      generateReceiptPdf({
        ...receiptData,
        module: moduleSlug === "bumijez" ? "bumijez" : isAlbarzah ? "albarzah" : "kohasil",
      });
      setReceiptError("");
    } catch (error) {
      console.error(`Failed to generate receipt for submission ${submission.id}`, error);
      setReceiptError("The receipt could not be generated. Please try again.");
    }
  }

  // Derive unique option lists from data for the filter dropdowns
  const pakejOptions = useMemo(() => {
    const set = new Set<string>();
    submissions.forEach((s) => { const p = s.form_data?.pakej; if (p) set.add(p); });
    return Array.from(set).sort();
  }, [submissions]);

  const negeriOptions = useMemo(() => {
    const set = new Set<string>();
    submissions.forEach((s) => {
      const n = getNegeriDisplay(s.form_data || {});
      if (n && n !== "N/A") set.add(n);
    });
    return Array.from(set).sort();
  }, [submissions]);

  const statusOptions = useMemo(
    () => Array.from(new Set(submissions.map((submission) => submission.status))).sort(),
    [submissions],
  );

  const familyStyles = useMemo(() => {
    const styles = new Map<string, { groupIndex: number; isGroupStart: boolean }>();
    let groupIndex = 0;
    let isGroupStart = true;

    submissions.forEach((submission) => {
      const no = String(submission.form_data?.no ?? "").trim();
      styles.set(submission.id, { groupIndex, isGroupStart });
      isGroupStart = false;

      if (no === "1" || !no) {
        groupIndex += 1;
        isGroupStart = true;
      }
    });

    return styles;
  }, [submissions]);

  function addCSVFamilySeparators(
    rows: Array<{ submissionId: string; memberNo: string; csv: string }>,
  ) {
    const separatedRows: string[] = [];

    rows.forEach((row, index) => {
      const previousRow = rows[index - 1];
      const currentGroup = familyStyles.get(row.submissionId)?.groupIndex;
      const previousGroup = previousRow
        ? familyStyles.get(previousRow.submissionId)?.groupIndex
        : undefined;

      if (
        index > 0 &&
        row.memberNo &&
        previousRow?.memberNo &&
        currentGroup !== undefined &&
        previousGroup !== undefined &&
        currentGroup !== previousGroup
      ) {
        separatedRows.push("");
      }

      separatedRows.push(row.csv);
    });

    return separatedRows;
  }

  function handleApplyFilter(f: FilterState) {
    setFilters({ ...f, search });
    setPage(1);
  }

  function clearOneFilter(key: keyof FilterState) {
    const next = { ...filters, [key]: "" };
    setFilters(next);
    if (key === "search") setSearch("");
    setPage(1);
  }

  // ── Column resize ──────────────────────────────────────────
  // null = not yet measured (renders with tableLayout:auto to get natural widths)
  const [colWidths, setColWidths] = useState<number[] | null>(null);
  const theadRowRef = useRef<HTMLTableRowElement>(null);
  const dragState = useRef<{ colIdx: number; startX: number; startW: number } | null>(null);

  // Reset measured widths whenever the module (column layout) changes
  useEffect(() => {
    setColWidths(null);
  }, [moduleSlug]);

  // Measure each th's natural width after first render, then lock to fixed layout
  useEffect(() => {
    if (colWidths !== null || !theadRowRef.current) return;
    const ths = Array.from(theadRowRef.current.querySelectorAll("th")).slice(0, activeCols.length);
    setColWidths(ths.map((th) => Math.ceil(th.getBoundingClientRect().width)));
  }, [colWidths]); // eslint-disable-line react-hooks/exhaustive-deps

  function onResizeStart(colIdx: number, e: React.PointerEvent) {
    if (!colWidths) return;
    e.preventDefault();
    dragState.current = { colIdx, startX: e.clientX, startW: colWidths[colIdx] };

    function onPointerMove(ev: PointerEvent) {
      if (!dragState.current) return;
      const { colIdx, startX, startW } = dragState.current;
      const delta = ev.clientX - startX;
      const newW = Math.max(40, Math.min(1200, startW + delta));
      setColWidths((prev) => {
        if (!prev) return prev;
        const next = [...prev];
        next[colIdx] = newW;
        return next;
      });
    }
    function onPointerUp() {
      dragState.current = null;
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    }
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  }
  // ──────────────────────────────────────────────────────────

  // Refs for syncing top & bottom scrollbars
  const tableWrapperRef = useRef<HTMLDivElement>(null);
  const topScrollRef = useRef<HTMLDivElement>(null);
  const innerDummyRef = useRef<HTMLDivElement>(null);

  // Keep inner dummy width in sync with actual table width
  useEffect(() => {
    const wrapper = tableWrapperRef.current;
    const dummy = innerDummyRef.current;
    if (!wrapper || !dummy) return;
    const syncWidth = () => {
      const table = wrapper.querySelector("table");
      dummy.style.width = table ? `${table.scrollWidth}px` : "100%";
    };
    syncWidth();
    const ro = new ResizeObserver(syncWidth);
    ro.observe(wrapper);
    return () => ro.disconnect();
  }, []);

  // Sync scroll: top bar → table wrapper
  function onTopScroll() {
    if (tableWrapperRef.current && topScrollRef.current) {
      tableWrapperRef.current.scrollLeft = topScrollRef.current.scrollLeft;
    }
  }
  // Sync scroll: table wrapper → top bar
  function onBottomScroll() {
    if (tableWrapperRef.current && topScrollRef.current) {
      topScrollRef.current.scrollLeft = tableWrapperRef.current.scrollLeft;
    }
  }

  // ── Helper: parse "DD/MM/YYYY" or "DD/MM/YYYY - ..." → Date | null ───────
  function parseDMY(dmy: string): Date | null {
    if (!dmy) return null;
    const [d, m, y] = dmy.split("/");
    if (!d || !m || !y) return null;
    const dt = new Date(`${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`);
    return isNaN(dt.getTime()) ? null : dt;
  }
  function startDateOfTempoh(raw?: string): Date | null {
    if (!raw) return null;
    return parseDMY(raw.split(" - ")[0].trim());
  }
  function tarikhKeahlianOf(raw?: string): string {
    if (!raw) return "";
    const startDate = raw.split(" - ")[0].trim();
    return parseDMY(startDate) ? startDate : "";
  }

  // ── Combined filter logic ────────────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    const f = filters;
    return submissions.filter((s) => {
      const fd = s.form_data || {};
      const umurStr = getUmurDisplay(fd);
      const negeriStr = getNegeriDisplay(fd);

      // ── Text search (across key fields) ──────────────────────────────
      if (q) {
        const haystack = [
          fd.nama ?? s.submitted_by ?? "",
          fd.no_kp ?? "",
          umurStr,
          fd.kategori ?? "",
          fd.no_ahli ?? "",
          fd.no_telefon ?? "",
          getAlamatDisplay(fd),
          getPoskodDisplay(fd),
          negeriStr,
          fd.pakej ?? "",
          fd.utama ?? "",
          s.status,
          s.tempoh_keahlian ?? "",
          s.tempoh_manfaat ?? "",
        ].join(" ").toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      // ── Nama ─────────────────────────────────────────────────────────
      if (f.nama) {
        const nama = (fd.nama ?? s.submitted_by ?? "").toLowerCase();
        if (!nama.includes(f.nama.toLowerCase())) return false;
      }

      // ── No KP ────────────────────────────────────────────────────────
      if (f.no_kp) {
        const kp = (fd.no_kp ?? fd.ic ?? "").replace(/\D/g, "");
        if (!kp.startsWith(f.no_kp.replace(/\D/g, ""))) return false;
      }

      // ── Status ───────────────────────────────────────────────────────
      if (f.status && s.status !== f.status) return false;

      // ── Pakej ────────────────────────────────────────────────────────
      if (f.pakej && !(fd.pakej ?? "").toLowerCase().includes(f.pakej.toLowerCase())) return false;

      // ── Negeri ───────────────────────────────────────────────────────
      if (f.negeri && !negeriStr.toLowerCase().includes(f.negeri.toLowerCase())) return false;

      // ── Umur range ───────────────────────────────────────────────────
      const umurNum = parseInt(umurStr, 10);
      if (f.umurMin && !isNaN(umurNum) && umurNum < parseInt(f.umurMin, 10)) return false;
      if (f.umurMax && !isNaN(umurNum) && umurNum > parseInt(f.umurMax, 10)) return false;

      // ── Tarikh Daftar range ──────────────────────────────────────────
      if (f.tarikhFrom || f.tarikhTo) {
        const rawTarikh = fd.tarikh_daftar || s.created_at;
        // parse both DD/MM/YYYY and ISO
        let tarikhDate: Date | null = parseDMY(rawTarikh);
        if (!tarikhDate) {
          const d = new Date(rawTarikh);
          tarikhDate = isNaN(d.getTime()) ? null : d;
        }
        if (tarikhDate) {
          if (f.tarikhFrom && tarikhDate < new Date(f.tarikhFrom)) return false;
          if (f.tarikhTo) {
            const toEnd = new Date(f.tarikhTo);
            toEnd.setDate(toEnd.getDate() + 1);
            if (tarikhDate >= toEnd) return false;
          }
        }
      }

      // ── Tempoh Keahlian start range ───────────────────────────────────
      if (f.tkFrom || f.tkTo) {
        const dt = startDateOfTempoh(s.tempoh_keahlian);
        if (dt) {
          if (f.tkFrom && dt < new Date(f.tkFrom)) return false;
          if (f.tkTo) {
            const toEnd = new Date(f.tkTo);
            toEnd.setDate(toEnd.getDate() + 1);
            if (dt >= toEnd) return false;
          }
        } else {
          // no tempoh set → exclude if filter is active
          if (f.tkFrom || f.tkTo) return false;
        }
      }

      // ── Tempoh Manfaat start range ────────────────────────────────────
      if (f.tmFrom || f.tmTo) {
        const dt = startDateOfTempoh(s.tempoh_manfaat);
        if (dt) {
          if (f.tmFrom && dt < new Date(f.tmFrom)) return false;
          if (f.tmTo) {
            const toEnd = new Date(f.tmTo);
            toEnd.setDate(toEnd.getDate() + 1);
            if (dt >= toEnd) return false;
          }
        } else {
          if (f.tmFrom || f.tmTo) return false;
        }
      }

      return true;
    }).sort((a, b) => {
      const groupA = familyStyles.get(a.id)?.groupIndex ?? 0;
      const groupB = familyStyles.get(b.id)?.groupIndex ?? 0;
      if (groupA !== groupB) return groupA - groupB;

      const noA = String(a.form_data?.no ?? "").trim();
      const noB = String(b.form_data?.no ?? "").trim();
      const numberA = Number(noA);
      const numberB = Number(noB);

      if (Number.isFinite(numberA) && Number.isFinite(numberB)) {
        return numberA - numberB;
      }
      return noA.localeCompare(noB, undefined, { numeric: true, sensitivity: "base" });
    });
  }, [submissions, search, filters, familyStyles]); // eslint-disable-line react-hooks/exhaustive-deps

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  if (loadError) {
    return (
      <section className="error-state" role="alert" aria-labelledby="submission-load-error-title">
        <h3 id="submission-load-error-title" style={{ margin: "0 0 0.375rem", color: "var(--color-admin-text)" }}>
          Unable to load submissions
        </h3>
        <p style={{ margin: "0 0 1rem" }}>{loadError}</p>
        <button type="button" className="btn-ghost" onClick={() => router.refresh()}>
          Try again
        </button>
      </section>
    );
  }

  function formatDate(iso: string) {
    if (!iso) return "N/A";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString("en-MY", {
      day: "2-digit", month: "2-digit", year: "numeric",
    });
  }

  function exportToCSV() {
    const headers = [
      "No. Pendaftaran",
      "NO",
      "NAMA PEMOHON",
      "NO KP",
      "UMUR",
      "KATEGORI",
      "PAKEJ",
      "UTAMA",
      "TARIKH DAFTAR",
      "STATUS",
      ...(isKohasil
        ? ["NO GAJI", "NO AHLI KOHASIL", "JABATAN", "NO AKAUN BANK", "NAMA BANK"]
        : ["NO AHLI"]),
      "IDENTITI",
      "NO TELEFON",
      "NAMA WARIS",
      "TELEFON WARIS",
      "HUBUNGAN WARIS",
      "ALAMAT 1",
      "POSKOD",
      "NEGERI",
      "TARIKH KEAHLIAN",
      "TEMPOH KEAHLIAN",
      "TEMPOH MANFAAT",
    ];

    let registrationCount = 0;
    const rows = filtered.map((s, index) => {
      const fd = s.form_data || {};
      const memberNo = String(fd.no ?? "").trim();
      const isPrimaryMember = !memberNo || memberNo === "1";
      const registrationNumber = isPrimaryMember ? ++registrationCount : "";
      const no = fd.no || (index + 1).toString();
      const nama = fd.nama || s.submitted_by || "";
      const no_kp = fd.no_kp || fd.ic || fd.no_ic || "";
      const umur = getUmurDisplay(fd);
      const kategori = fd.kategori || fd.statusKeahlian || "AHLI";
      const showKohasilMemberData = isKohasil && isKohasilPrimaryCategory(kategori);
      const pakej = fd.pakej || "";
      const utama = fd.utama || nama;
      const tarikh_daftar = fd.tarikh_daftar || formatDate(s.created_at);
      const status = s.status;
      const no_ahli = fd.no_ahli || "";
      const kohasilSalaryData = getKohasilSalaryDeductionData(fd);
      const identity = isKohasil
        ? isPrimaryMember
          ? (isKohasilNonMemberCategory(kategori) ? "BUKAN ANGGOTA" : "ANGGOTA")
          : ""
        : isPrimaryMember
          ? fd.bukan_anggota || (no_ahli ? "" : "BUKAN ANGGOTA")
          : "";
      const no_telefon = fd.no_telefon || fd.telefon || fd.phone || "";
      const nama_waris = fd.namaWaris || fd.nama_waris || "";
      const telefon_waris = fd.telefonWaris || fd.telefon_waris || "";
      const hubungan_waris = fd.hubunganWaris || fd.hubungan_waris || "";
      const alamat1 = fd.alamat1 || fd.alamat || "";
      const alamat2 = fd.alamat2 || "";
      const poskod = getPoskodDisplay(fd) === "N/A" ? "" : getPoskodDisplay(fd);
      const negeri = getNegeriDisplay(fd) === "N/A" ? "" : getNegeriDisplay(fd);
      const tk = s.tempoh_keahlian || "";
      const tarikh_keahlian = tarikhKeahlianOf(tk);
      const tkParts = tk.split(" - ").map((p: string) => p.trim());
      const tempoh_keahlian = tk
        ? (tkParts.length === 1 || !tkParts[1] ? `${tkParts[0]} - Hingga Tamat Perkhidmatan` : tk)
        : "";
      const tempoh_manfaat = s.tempoh_manfaat || "";
      const memberDataFields = isKohasil
        ? [
            csvTextField(showKohasilMemberData ? kohasilSalaryData.noGaji : ""),
            csvTextField(showKohasilMemberData ? no_ahli : ""),
            csvField(showKohasilMemberData ? kohasilSalaryData.jabatanCawangan : ""),
            csvTextField(showKohasilMemberData ? kohasilSalaryData.noAkaunBank : ""),
            csvField(showKohasilMemberData ? kohasilSalaryData.namaBank : ""),
          ]
        : [csvTextField(no_ahli)];

      return {
        submissionId: s.id,
        memberNo,
        csv: [
          registrationNumber,
          no,
          csvField(nama),
          csvTextField(no_kp),
          csvField(umur === "N/A" ? "" : umur),
          csvField(kategori),
          csvField(pakej),
          csvField(utama),
          csvField(tarikh_daftar),
          csvField(status),
          ...memberDataFields,
          csvField(identity),
          csvTextField(no_telefon),
          csvField(nama_waris),
          csvTextField(telefon_waris),
          csvField(hubungan_waris),
          csvField(alamat1),
          csvTextField(poskod),
          csvField(negeri),
          csvField(tarikh_keahlian),
          csvField(tempoh_keahlian),
          csvField(tempoh_manfaat),
        ].join(","),
      };
    });

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" +
      [headers.join(","), ...addCSVFamilySeparators(rows)].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    const module_name = moduleName || "Module";
    const date = new Date().toISOString().slice(0, 10);
    link.setAttribute("download", `Export_${module_name}_${date}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function exportFuneralModuleCSV(isBumijez = false) {
    const headers = [
      "TARIKH DAFTAR",
      ...(!isBumijez ? ["TARIKH MOHON"] : []),
      "NAMA PEMOHON",
      "NO KP",
      "UMUR",
      "NO TELEFON",
      "PAKEJ",
      "NAMA WARIS",
      "HUBUNGAN",
      "TEL WARIS",
      "NAMA KAWAN",
      "NO TEL KAWAN",
      "KATEGORI KAWAN",
      "DIPERKENALKAN OLEH",
      "NO TEL DIPERKENALKAN",
      "ALAMAT",
      "POSKOD",
      "DAERAH/BANDAR",
      "NEGERI",
      "TARIKH KEAHLIAN",
      "TEMPOH KEAHLIAN",
      "TEMPOH MANFAAT",
      "STATUS",
    ];

    const rows = filtered.map((s) => {
      const fd = s.form_data || {};
      const nama = fd.nama || s.submitted_by || "";
      const no_kp = fd.no_kp || fd.ic || fd.no_ic || "";
      const umur = getUmurDisplay(fd);
      const no_telefon = fd.no_telefon || fd.telefon || fd.phone || "";
      const pakej = fd.pakej || "";
      const tarikh_daftar = fd.tarikh_daftar || formatDate(s.created_at);
      const tarikh_mohon = fd.tarikh_mohon || "";
      const nama_waris = fd.namaWaris || fd.nama_waris || "";
      const hubungan_waris = fd.hubunganWaris || fd.hubungan_waris || "";
      const telefon_waris = fd.telefonWaris || fd.telefon_waris || "";
      const nama_kawan = fd.namaKawan || fd.nama_kawan || "";
      const tel_kawan = fd.telefonKawan || fd.telefon_kawan || "";
      const jenis_kawan = fd.jenisKawan || fd.jenis_kawan || "";
      const nama_perkenalkan = fd.namaPerkenalkan || fd.nama_perkenalkan || "";
      const tel_perkenalkan = fd.telefonPerkenalkan || fd.telefon_perkenalkan || "";
      const alamat = fd.alamat1 || fd.alamat || "";
      const poskod = getPoskodDisplay(fd) === "N/A" ? "" : getPoskodDisplay(fd);
      const daerah = fd.alamat3 || fd.daerah || "";
      const negeri = getNegeriDisplay(fd) === "N/A" ? "" : getNegeriDisplay(fd);
      const tarikh_keahlian = tarikhKeahlianOf(s.tempoh_keahlian);

      return {
        submissionId: s.id,
        memberNo: String(fd.no ?? "").trim(),
        csv: [
          `"${tarikh_daftar}"`,
          ...(!isBumijez ? [`"${tarikh_mohon}"`] : []),
          `"${nama.replace(/"/g, '""')}"`,
          `="${no_kp}"`,
          `"${umur === "N/A" ? "" : umur}"`,
          `"${no_telefon}"`,
          `"${pakej}"`,
          `"${nama_waris.replace(/"/g, '""')}"`,
          `"${hubungan_waris}"`,
          `"${telefon_waris}"`,
          `"${nama_kawan.replace(/"/g, '""')}"`,
          `"${tel_kawan}"`,
          `"${jenis_kawan}"`,
          `"${nama_perkenalkan.replace(/"/g, '""')}"`,
          `"${tel_perkenalkan}"`,
          `"${alamat.replace(/"/g, '""')}"`,
          `"${poskod}"`,
          `"${daerah}"`,
          `"${negeri}"`,
          `"${tarikh_keahlian}"`,
          `"${s.tempoh_keahlian || ""}"`,
          `"${s.tempoh_manfaat || ""}"`,
          `"${s.status}"`,
        ].join(","),
      };
    });

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" +
      [headers.join(","), ...addCSVFamilySeparators(rows)].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    const module_name = moduleName || (isBumijez ? "Bumijez" : "AlBarzah");
    const date = new Date().toISOString().slice(0, 10);
    link.setAttribute("download", `Export_${module_name}_${date}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }


  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>

      {/* Top Search & Actions Bar */}
      <div className="search-action-bar" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", flexWrap: "wrap" }}>
        {/* Search input */}
        {/* <div style={{ position: "relative", flex: 1, minWidth: 220, maxWidth: 420 }}>
          <Search size={15} style={{
            position: "absolute", left: "0.875rem", top: "50%",
            transform: "translateY(-50%)",
            color: "var(--color-admin-text-muted)", pointerEvents: "none",
          }} />
          <input
            id="submission-search"
            type="search"
            placeholder="Search by nama, IC, negeri, pakej..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="form-input"
            style={{ paddingLeft: "2.5rem" }}
          />
        </div> */}

        <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
          {/* Filter button */}
          <button
            id="open-filter-btn"
            onClick={() => setFilterOpen(true)}
            className={clsx("btn-ghost", countActiveFilters(filters) > 0 && "btn-primary")}
            style={{
              display: "flex", alignItems: "center", gap: "0.5rem",
              padding: "0.5rem 1rem",
              position: "relative",
              ...(countActiveFilters(filters) > 0 ? {} : {
                borderColor: "var(--color-admin-border-bright)",
                color: "var(--color-admin-text)",
              }),
            }}
          >
            <SlidersHorizontal size={15} aria-hidden="true" />
            <span>Filter</span>
            {countActiveFilters(filters) > 0 && (
              <span style={{
                background: "var(--color-admin-primary-soft)",
                color: "var(--color-admin-primary-strong)",
                borderRadius: "var(--radius-sm)",
                fontSize: "0.6875rem", fontWeight: 700, padding: "0.05rem 0.45rem",
              }}>{countActiveFilters(filters)}</span>
            )}
          </button>

          {/* Export */}
          <button
            id="export-csv-btn"
            onClick={
              isBumijez
                ? () => exportFuneralModuleCSV(true)
                : isAlbarzah
                  ? () => exportFuneralModuleCSV()
                  : exportToCSV
            }
            className="btn-ghost"
            style={{
              display: "flex", alignItems: "center", gap: "0.5rem",
              padding: "0.5rem 1rem",
              borderColor: "var(--color-admin-border-bright)",
              color: "var(--color-admin-text)",
            }}
          >
            <FileSpreadsheet size={16} aria-hidden="true" style={{ color: "var(--color-admin-accent)" }} />
            <span>Export CSV</span>
            <Download size={14} aria-hidden="true" style={{ opacity: 0.7 }} />
          </button>

          <button
            id="refresh-submissions-btn"
            type="button"
            onClick={refreshSubmissions}
            className="btn-ghost"
            disabled={isRefreshing}
            aria-label="Refresh submissions"
            title="Fetch the latest submissions"
            style={{
              display: "flex", alignItems: "center", gap: "0.5rem",
              padding: "0.5rem 1rem",
              minHeight: 44,
              borderColor: "var(--color-admin-border-bright)",
              color: "var(--color-admin-text)",
            }}
          >
            <RefreshCw size={16} aria-hidden="true" className={isRefreshing ? "animate-spin" : undefined} />
            <span>{isRefreshing ? "Refreshing…" : "Refresh"}</span>
          </button>

        </div>
      </div>

      {/* Active filter chips */}
      {(() => {
        const chips: { key: keyof FilterState; label: string }[] = [];
        if (filters.nama) chips.push({ key: "nama", label: `Nama: ${filters.nama}` });
        if (filters.no_kp) chips.push({ key: "no_kp", label: `No KP: ${filters.no_kp}` });
        if (filters.status) chips.push({ key: "status", label: `Status: ${filters.status}` });
        if (filters.pakej) chips.push({ key: "pakej", label: `Pakej: ${filters.pakej}` });
        if (filters.negeri) chips.push({ key: "negeri", label: `Negeri: ${filters.negeri}` });
        if (filters.umurMin) chips.push({ key: "umurMin", label: `Umur ≥ ${filters.umurMin}` });
        if (filters.umurMax) chips.push({ key: "umurMax", label: `Umur ≤ ${filters.umurMax}` });
        if (filters.tarikhFrom) chips.push({ key: "tarikhFrom", label: `Tarikh ≥ ${filters.tarikhFrom}` });
        if (filters.tarikhTo) chips.push({ key: "tarikhTo", label: `Tarikh ≤ ${filters.tarikhTo}` });
        if (filters.tkFrom) chips.push({ key: "tkFrom", label: `T.Keahlian ≥ ${filters.tkFrom}` });
        if (filters.tkTo) chips.push({ key: "tkTo", label: `T.Keahlian ≤ ${filters.tkTo}` });
        if (filters.tmFrom) chips.push({ key: "tmFrom", label: `T.Manfaat ≥ ${filters.tmFrom}` });
        if (filters.tmTo) chips.push({ key: "tmTo", label: `T.Manfaat ≤ ${filters.tmTo}` });
        if (chips.length === 0) return null;
        return (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.375rem", alignItems: "center" }}>
            <span style={{ fontSize: "0.75rem", color: "var(--color-admin-text-muted)", marginRight: 2 }}>
              Active filters:
            </span>
            {chips.map(({ key, label }) => (
              <span
                key={key}
                style={{
                  display: "inline-flex", alignItems: "center", gap: "0.25rem",
                  background: "var(--color-admin-primary-soft)",
                  border: "1px solid var(--color-admin-border-bright)",
                  color: "var(--color-admin-primary)",
                  borderRadius: "var(--radius-sm)",
                  fontSize: "0.7rem", fontWeight: 600,
                  padding: "0.2rem 0.5rem 0.2rem 0.625rem",
                }}
              >
                {label}
                <button
                  type="button"
                  className="filter-chip-remove"
                  onClick={() => clearOneFilter(key)}
                  style={{
                    color: "inherit",
                  }}
                  aria-label={`Remove ${label} filter`}
                >
                  <XIcon size={14} aria-hidden="true" />
                </button>
              </span>
            ))}
            <button
              type="button"
              className="filter-clear-all"
              onClick={() => { setFilters(EMPTY_FILTER); setSearch(""); setPage(1); }}
              style={{
                cursor: "pointer",
              }}
            >
              Clear all
            </button>
          </div>
        );
      })()}

      {/* Top Mirror Scrollbar */}
      {receiptError && (
        <p role="alert" style={{ color: "var(--color-admin-danger)", margin: "0 0 0.75rem" }}>
          {receiptError}
        </p>
      )}
      <div
        ref={topScrollRef}
        onScroll={onTopScroll}
        aria-hidden="true"
        style={{
          overflowX: "auto",
          overflowY: "hidden",
          height: 12,
          borderRadius: "var(--radius-md) var(--radius-md) 0 0",
          marginBottom: -1,
        }}
      >
        <div ref={innerDummyRef} style={{ height: 1 }} />
      </div>

      {/* Excel Structure Data Table */}
      <div
        ref={tableWrapperRef}
        onScroll={onBottomScroll}
        className="surface"
        role="region"
        aria-label={`${moduleName || "Module"} submissions`}
        tabIndex={0}
        style={{
          overflowX: "auto",
          overflowY: "auto",
          maxHeight: "calc(100vh - 280px)",
          WebkitOverflowScrolling: "touch",
          borderRadius: "0 0 var(--radius-lg) var(--radius-lg)",
          border: "1px solid var(--color-admin-border)",
        }}
      >
        <table
          className="admin-table"
          style={{
            fontSize: "0.8125rem",
            width: colWidths ? undefined : "100%",
            borderCollapse: "collapse",
            minWidth: 1000,
            tableLayout: colWidths ? "fixed" : "auto",
          }}
        >
          <caption className="sr-only">
            {moduleName || "Module"} submissions
          </caption>
          {/* colgroup rendered after widths are measured */}
          {colWidths && (
            <colgroup>
              {activeCols.map((_, i) => (
                <col key={i} style={{ width: colWidths[i] }} />
              ))}
              {showActions && (
                <col
                  style={{
                    width: isKohasil || isAlbarzah ? (canEdit ? 200 : 136) : 128,
                  }}
                />
              )}
            </colgroup>
          )}
          <thead>
            <tr
              ref={theadRowRef}
              style={{
                background: "var(--color-admin-surface-2)",
                borderBottom: "1px solid var(--color-admin-border)",
                position: "sticky",
                top: 0,
                zIndex: 2,
              }}
            >
              {activeCols.map((col, i) => (
                <th
                  key={col.label}
                  style={{
                    position: "relative",
                    userSelect: "none",
                    textAlign: col.center ? "center" : undefined,
                    ...(colWidths ? {
                      width: colWidths[i],
                      overflow: "hidden",
                      whiteSpace: "nowrap",
                      textOverflow: "ellipsis",
                    } : {
                      whiteSpace: "nowrap",
                    }),
                  }}
                >
                  {col.label}
                  {colWidths && (
                    <span
                      role="separator"
                      aria-orientation="vertical"
                      aria-valuemin={40}
                      aria-valuemax={1200}
                      aria-valuenow={colWidths[i]}
                      aria-label={`Resize ${col.label} column`}
                      tabIndex={0}
                      onPointerDown={(e) => onResizeStart(i, e)}
                      onKeyDown={(event) => {
                        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                        event.preventDefault();
                        const delta = event.key === "ArrowRight" ? 16 : -16;
                        setColWidths((previous) => {
                          if (!previous) return previous;
                          const next = [...previous];
                          next[i] = Math.max(40, Math.min(1200, next[i] + delta));
                          return next;
                        });
                      }}
                      title="Drag or use arrow keys to resize"
                      className="column-resizer"
                      style={{
                        position: "absolute",
                        right: -22,
                        top: "50%",
                        width: 44,
                        height: 44,
                        transform: "translateY(-50%)",
                        display: "grid",
                        placeItems: "center",
                        border: 0,
                        padding: 0,
                        color: "var(--color-admin-primary)",
                        cursor: "col-resize",
                        touchAction: "none",
                        zIndex: 1,
                      }}
                    >
                      <span aria-hidden="true" className="column-resizer-mark" />
                    </span>
                  )}
                </th>
              ))}
              {showActions && (
                <th
                  style={{
                    ...actionPinStyle,
                    zIndex: 3,
                    textAlign: "center",
                    background: "var(--color-admin-surface-2)",
                  }}
                >
                  ACTIONS
                </th>
              )}
            </tr>
          </thead>
          <tbody>
              {paginated.length === 0 && (
                <tr>
                  <td
                    colSpan={activeCols.length + (showActions ? 1 : 0)}
                    style={{ textAlign: "center", padding: "3rem", color: "var(--color-admin-text-muted)" }}
                  >
                    No matching records found.
                  </td>
                </tr>
              )}
              {paginated.map((s, i) => {
                const fd = s.form_data || {};
                const familyStyle = familyStyles.get(s.id);
                const rowBackground = (familyStyle?.groupIndex ?? 0) % 2 === 0
                  ? "var(--color-admin-surface)"
                  : "color-mix(in srgb, var(--color-admin-primary) 6%, var(--color-admin-surface))";
                const rowStyle = {
                  borderBottom: "1px solid var(--color-admin-border)",
                  backgroundColor: rowBackground,
                  ...(familyStyle?.isGroupStart
                    ? { borderTop: "2px solid color-mix(in srgb, var(--color-admin-primary) 40%, var(--color-admin-border))" }
                    : {}),
                };
                const nama = fd.nama || s.submitted_by || "N/A";
                const no_kp = formatIC(fd.no_kp || fd.ic || fd.no_ic);
                const umur = getUmurDisplay(fd);
                const rawNoTelefon = String(fd.no_telefon || fd.telefon || fd.phone || "");
                const no_telefon = formatPhone(rawNoTelefon);
                const alamatStr = fd.alamat1 || fd.alamat || "";
                const poskodStr = getPoskodDisplay(fd);
                const negeriStr = getNegeriDisplay(fd);
                const pakej = fd.pakej || "N/A";
                const tarikh_daftar = fd.tarikh_daftar || formatDate(s.created_at);
                const receiptData = isAlbarzah
                  ? getAlbarzahReceiptData(s, isBumijez ? "bumijez" : "albarzah")
                  : isKohasil
                    ? parseReceiptData(fd.receiptData)
                    : null;

                // ── Al-Barzah specific row ────────────────────────────────
                if (isAlbarzah) {
                  const nama_waris = fd.namaWaris || fd.nama_waris || "N/A";
                  const hubungan_waris = fd.hubunganWaris || fd.hubungan_waris || "N/A";
                  const rawTelefonWaris = String(fd.telefonWaris || fd.telefon_waris || "");
                  const nama_kawan = fd.namaKawan || fd.nama_kawan || "N/A";
                  const rawTelefonKawan = String(fd.telefonKawan || fd.telefon_kawan || "");
                  const jenis_kawan = fd.jenisKawan || fd.jenis_kawan || "N/A";
                  const nama_perkenalkan = fd.namaPerkenalkan || fd.nama_perkenalkan || "N/A";
                  const rawTelefonPerkenalkan = String(fd.telefonPerkenalkan || fd.telefon_perkenalkan || "");
                  const daerah = fd.alamat3 || fd.daerah || "N/A";
                  const tarikh_mohon = fd.tarikh_mohon || "";

                  return (
                    <tr
                      key={s.id}
                      style={rowStyle}
                    >
                      {/* 1. Tarikh Daftar */}
                      <td style={{ whiteSpace: "nowrap", color: "var(--color-admin-text-muted)", fontSize: "0.75rem" }}>
                        {tarikh_daftar}
                      </td>
                      {!isBumijez && (
                        <td style={{ whiteSpace: "nowrap", color: "var(--color-admin-text-muted)", fontSize: "0.75rem" }}>
                          {tarikh_mohon || "N/A"}
                        </td>
                      )}
                      {/* 3. Nama */}
                      <td style={{ fontWeight: 600, color: "var(--color-admin-text)" }}>{nama}</td>
                      {/* 4. No KP */}
                      <td style={{ fontFamily: "monospace", color: "var(--color-admin-primary)", fontSize: "0.75rem" }}>
                        {no_kp}
                      </td>
                      {/* 5. Umur */}
                      <td style={{ textAlign: "center", fontWeight: 600, color: "var(--color-admin-text)" }}>
                        {umur}
                      </td>

                      {/* 6. No Telefon */}
                      <td style={{ fontFamily: "monospace", fontSize: "0.75rem" }}>
                        <PhoneActionLink
                          phone={rawNoTelefon}
                          contactName={nama}
                          onSelect={setContactPhone}
                        />
                      </td>
                      {/* 5. Pakej */}
                      <td style={{ fontWeight: 500, color: "var(--color-admin-accent)" }}>
                        {pakej}
                      </td>
                      {/* 7. Nama Waris */}
                      <td style={{ fontWeight: 500, color: "var(--color-admin-text)" }}>
                        {nama_waris}
                      </td>
                      {/* 8. Hubungan */}
                      <td style={{ color: "var(--color-admin-text-muted)", whiteSpace: "nowrap" }}>
                        {hubungan_waris}
                      </td>
                      {/* 9. Tel Waris */}
                      <td style={{ fontFamily: "monospace", color: "var(--color-admin-text-muted)", fontSize: "0.75rem" }}>
                        <PhoneActionLink
                          phone={rawTelefonWaris}
                          contactName={nama_waris}
                          onSelect={setContactPhone}
                        />
                      </td>
                      {/* 10. Nama Kawan */}
                      <td style={{ fontWeight: 500, color: "var(--color-admin-text)" }}>
                        {nama_kawan}
                      </td>
                      {/* 11. No Tel Kawan */}
                      <td style={{ fontFamily: "monospace", color: "var(--color-admin-text-muted)", fontSize: "0.75rem" }}>
                        <PhoneActionLink
                          phone={rawTelefonKawan}
                          contactName={nama_kawan}
                          onSelect={setContactPhone}
                        />
                      </td>
                      {/* 12. Kategori Kawan */}
                      <td style={{ color: "var(--color-admin-text-muted)", whiteSpace: "nowrap" }}>
                        {jenis_kawan}
                      </td>
                      {/* 13. Diperkenalkan */}
                      <td style={{ fontWeight: 500, color: "var(--color-admin-text)" }}>
                        {nama_perkenalkan}
                      </td>
                      {/* 13. Tel Diperkenalkan */}
                      <td style={{ fontFamily: "monospace", color: "var(--color-admin-text-muted)", fontSize: "0.75rem"}}>
                        <PhoneActionLink
                          phone={rawTelefonPerkenalkan}
                          contactName={nama_perkenalkan}
                          onSelect={setContactPhone}
                        />
                      </td>
                      {/* 14. Alamat */}
                      <td style={{ overflow: "hidden", textOverflow: "ellipsis", color: "var(--color-admin-text-muted)" }}>
                        {alamatStr}
                      </td>
                      {/* 15. Poskod */}
                      <td style={{ textAlign: "center", fontFamily: "monospace", color: "var(--color-admin-text-muted)", fontSize: "0.75rem" }}>
                        {poskodStr}
                      </td>
                      {/* 16. Daerah/Bandar */}
                      <td style={{ color: "var(--color-admin-text-muted)" }}>
                        {daerah}
                      </td>
                      {/* 17. Negeri */}
                      <td style={{ fontWeight: 500, color: "var(--color-admin-text)" }}>{negeriStr}</td>
                      {/* 18. Tempoh Keahlian */}
                      <td style={{ textAlign: "center", color: "var(--color-admin-text-muted)" }}>
                        {s.tempoh_keahlian || "N/A"}
                      </td>
                      {/* 19. Tempoh Manfaat */}
                      <td style={{ textAlign: "center", color: "var(--color-admin-text-muted)" }}>
                        {s.tempoh_manfaat || "N/A"}
                      </td>
                      {/* 20. Status */}
                      {/* 20. Status */}
                      <td>
                        {/* Map new status values to badge classes */}
                        {(() => {
                          const statusMap: Record<string, string> = {
                            baru: "badge-new",
                            terima: "badge-new",
                            tangguh: "badge-reviewed",
                            proses: "badge-reviewed",
                            aktif: "badge-completed",
                            tamat: "badge-archived",
                            "tak layak": "badge-archived",
                            "lebih umur": "badge-archived",
                            meninggal: "badge-archived",
                          };
                          const badgeClass = statusMap[s.status] || "badge-new";
                          return (
                            <span className={clsx("badge", badgeClass)} style={{ textTransform: "capitalize" }}>
                              {s.status}
                            </span>
                          );
                        })()}
                      </td>
                      {/* 19. Actions */}
                      {showActions && (
                        <td
                          style={{
                            ...actionPinStyle,
                            textAlign: "center",
                            background: rowBackground,
                          }}
                        >
                          <div style={{ display: "flex", gap: "0.375rem", justifyContent: "center" }}>
                            {["terima", "proses", "aktif"].includes(s.status) && (
                              <button
                                type="button"
                                onClick={() => handleReceiptDownload(s)}
                                disabled={!receiptData}
                                className="btn-ghost"
                                style={{
                                  width: 44,
                                  minWidth: 44,
                                  height: 44,
                                  minHeight: 44,
                                  padding: 0,
                                  justifyContent: "center",
                                  gap: receiptData ? 0 : "0.375rem",
                                  cursor: receiptData ? "pointer" : "not-allowed",
                                  opacity: receiptData ? 1 : 0.55,
                                  whiteSpace: "nowrap",
                                }}
                                aria-label={
                                  receiptData
                                    ? `Download receipt for ${nama}`
                                    : `Receipt unavailable for ${nama}`
                                }
                                title={
                                  receiptData
                                    ? `Download receipt for ${nama}`
                                    : "Required application details are missing, so this receipt cannot be generated."
                                }
                              >
                                <Download size={16} aria-hidden="true" />
                                {/* <span>{!receiptData ? "Unavailable" : ""}</span> */}
                              </button>
                            )}
                            {canEdit && (
                              <>
                                <button
                                  id={`edit-${s.id}`}
                                  onClick={() => setEditingItem(s)}
                                  className="btn-ghost"
                                  style={{ width: 44, minWidth: 44, height: 44, minHeight: 44, padding: 0, justifyContent: "center" }}
                                  aria-label={`Edit ${nama}`}
                                >
                                  <Pencil size={16} aria-hidden="true" />
                                </button>
                                <button
                                  id={`delete-${s.id}`}
                                  onClick={() => setDeletingItem(s)}
                                  className="btn-danger"
                                  style={{ width: 44, minWidth: 44, height: 44, minHeight: 44, padding: 0, justifyContent: "center" }}
                                  aria-label={`Delete ${nama}`}
                                >
                                  <Trash2 size={16} aria-hidden="true" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                }

                // ── Generic modules row ───────────────────────────────────
                const rowNo = fd.no || ((page - 1) * PAGE_SIZE + i + 1).toString();
                const kategori = fd.kategori || fd.statusKeahlian || "AHLI";
                const showKohasilMemberData = isKohasil && isKohasilPrimaryCategory(kategori);
                const no_ahli = fd.no_ahli || (fd.bukan_anggota ? "BUKAN ANGGOTA" : "N/A");
                const kohasilSalaryData = getKohasilSalaryDeductionData(fd);
                const nama_waris = fd.namaWaris || fd.nama_waris || "N/A";
                const telefon_waris = formatPhone(fd.telefonWaris || fd.telefon_waris);
                const hubungan_waris = fd.hubunganWaris || fd.hubungan_waris || "N/A";
                const utama = fd.utama || nama;

                return (
                  <tr
                    key={s.id}
                    style={rowStyle}
                  >
                    <td style={{ textAlign: "center", color: "var(--color-admin-text-muted)", fontWeight: 600 }}>
                      {rowNo}
                    </td>
                    <td style={{ fontWeight: 600, color: "var(--color-admin-text)" }}>
                      {nama}
                    </td>
                    <td style={{ fontFamily: "monospace", color: "var(--color-admin-primary)", fontSize: "0.75rem" }}>
                      {no_kp}
                    </td>
                    <td style={{ fontWeight: 600, color: "var(--color-admin-text)" }}>
                      {umur}
                    </td>
                    <td>
                      <span
                        className={`category-badge ${
                          kategori === "AHLI"
                            ? "category-badge--member"
                            : kategori === "PASANGAN"
                              ? "category-badge--spouse"
                              : kategori === "ANAK"
                                ? "category-badge--child"
                                : "category-badge--other"
                        }`}
                        style={{
                          textTransform: "uppercase",
                        }}
                      >
                        {kategori}
                      </span>
                    </td>
                    {isKohasil && (
                      <>
                        <td>{showKohasilMemberData ? kohasilSalaryData.noGaji || "N/A" : ""}</td>
                        <td style={{ color: no_ahli === "BUKAN ANGGOTA" ? "var(--color-admin-danger)" : "var(--color-admin-text)" }}>
                          {showKohasilMemberData ? no_ahli : ""}
                        </td>
                        <td>{showKohasilMemberData ? kohasilSalaryData.jabatanCawangan || "N/A" : ""}</td>
                        <td style={{ fontFamily: "monospace" }}>{showKohasilMemberData ? kohasilSalaryData.noAkaunBank || "N/A" : ""}</td>
                        <td>{showKohasilMemberData ? kohasilSalaryData.namaBank || "N/A" : ""}</td>
                      </>
                    )}
                    {!isKohasil && (
                      <td style={{ color: no_ahli === "BUKAN ANGGOTA" ? "var(--color-admin-danger)" : "var(--color-admin-text)" }}>
                        {no_ahli}
                      </td>
                    )}
                    <td>{no_telefon}</td>
                    <td style={{ fontWeight: 500, color: "var(--color-admin-text)", whiteSpace: "nowrap" }}>
                      {nama_waris}
                    </td>
                    <td style={{ fontFamily: "monospace", color: "var(--color-admin-text-muted)", fontSize: "0.75rem", whiteSpace: "nowrap" }}>
                      {telefon_waris}
                    </td>
                    <td style={{ color: "var(--color-admin-text-muted)", whiteSpace: "nowrap" }}>
                      {hubungan_waris}
                    </td>
                    <td style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "var(--color-admin-text-muted)" }}>
                      {alamatStr}
                    </td>
                    <td style={{ fontFamily: "monospace", color: "var(--color-admin-text-muted)", fontSize: "0.75rem" }}>
                      {poskodStr}
                    </td>
                    <td style={{ fontWeight: 500, color: "var(--color-admin-text)" }}>
                      {negeriStr}
                    </td>
                    <td style={{ fontWeight: 500, color: "var(--color-admin-accent)" }}>
                      {pakej}
                    </td>
                    <td style={{ whiteSpace: "nowrap", color: "var(--color-admin-text-muted)", fontSize: "0.75rem" }}>
                      {tarikh_daftar}
                    </td>
                    <td style={{ fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {utama}
                    </td>
                    {/* Tempoh Keahlian */}
                    <td style={{ textAlign: "center", color: "var(--color-admin-text-muted)", whiteSpace: "nowrap" }}>
                      {(() => {
                        const tk = s.tempoh_keahlian;
                        if (!tk) return "N/A";
                        const parts = tk.split(" - ").map((p: string) => p.trim());
                        if (parts.length === 1 || !parts[1]) return `${parts[0]} - Hingga Tamat Perkhidmatan`;
                        return tk;
                      })()}
                    </td>
                    {/* Tempoh Manfaat */}
                    <td style={{ textAlign: "center", color: "var(--color-admin-text-muted)", whiteSpace: "nowrap" }}>
                      {s.tempoh_manfaat || "N/A"}
                    </td>
                    <td>
                      {/* Map new status values to badge classes */}
                      {(() => {
                        const statusMap: Record<string, string> = {
                          baru: "badge-new",
                          terima: "badge-new",
                          tangguh: "badge-reviewed",
                          proses: "badge-reviewed",
                          aktif: "badge-completed",
                          tamat: "badge-archived",
                          "tak layak": "badge-archived",
                          "lebih umur": "badge-archived",
                          meninggal: "badge-archived",
                        };
                        const badgeClass = statusMap[s.status] || "badge-new";
                        return (
                          <span className={clsx("badge", badgeClass)} style={{ textTransform: "capitalize" }}>
                            {s.status}
                          </span>
                        );
                      })()}
                    </td>
                    {showActions && (
                      <td
                        style={{
                          ...actionPinStyle,
                          textAlign: "center",
                          background: rowBackground,
                        }}
                      >
                        <div style={{ display: "flex", gap: "0.375rem", justifyContent: "center" }}>
                          {(isKohasil || (isAlbarzah && ["terima", "proses", "aktif"].includes(s.status))) && (
                            <button
                              type="button"
                              onClick={() => handleReceiptDownload(s)}
                              disabled={!receiptData}
                              className="btn-ghost"
                              style={{
                                width: 44,
                                minWidth: 44,
                                height: 44,
                                minHeight: 44,
                                padding: 0,
                                justifyContent: "center",
                                gap: receiptData ? 0 : "0.375rem",
                                cursor: receiptData ? "pointer" : "not-allowed",
                                opacity: receiptData ? 1 : 0.55,
                                whiteSpace: "nowrap",
                              }}
                              aria-label={
                                receiptData
                                  ? `Download receipt for ${nama}`
                                  : `Receipt unavailable for ${nama}`
                              }
                              title={
                                receiptData
                                  ? `Download receipt for ${nama}`
                                  : "Required application details are missing, so this receipt cannot be generated."
                              }
                            >
                              <Download size={16} aria-hidden="true" />
                              {!receiptData && <span>Unavailable</span>}
                            </button>
                          )}
                          {canEdit && (
                            <>
                              <button
                                id={`edit-${s.id}`}
                                onClick={() => setEditingItem(s)}
                                className="btn-ghost"
                                style={{ width: 44, minWidth: 44, height: 44, minHeight: 44, padding: 0, justifyContent: "center" }}
                                aria-label={`Edit ${nama}`}
                              >
                                <Pencil size={16} aria-hidden="true" />
                              </button>
                              <button
                                id={`delete-${s.id}`}
                                onClick={() => setDeletingItem(s)}
                                className="btn-danger"
                                style={{ width: 44, minWidth: 44, height: 44, minHeight: 44, padding: 0, justifyContent: "center" }}
                                aria-label={`Delete ${nama}`}
                              >
                                <Trash2 size={16} aria-hidden="true" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 0.25rem" }}>
          <span style={{ fontSize: "0.8125rem", color: "var(--color-admin-text-muted)" }}>
            Showing {filtered.length} total entry records · page {page} of {totalPages}
          </span>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              id="pagination-prev"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn-ghost"
              style={{ padding: "0.5rem", minHeight: 44, minWidth: 44 }}
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              id="pagination-next"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="btn-ghost"
              style={{ padding: "0.5rem", minHeight: 44, minWidth: 44 }}
              aria-label="Next page"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      <FilterModal
        isOpen={filterOpen}
        onClose={() => setFilterOpen(false)}
        current={filters}
        onApply={handleApplyFilter}
        negeriOptions={negeriOptions}
        pakejOptions={pakejOptions}
        statusOptions={statusOptions}
      />

      {/* Modals */}
      <AnimatePresence>
        {contactPhone && (
          <PhoneActionDialog
            phone={contactPhone}
            onClose={() => setContactPhone(null)}
          />
        )}
        {editingItem && (
          <EditModal
            submission={editingItem}
            moduleSlug={moduleSlug}
            onClose={() => setEditingItem(null)}
            onSaved={() => { setEditingItem(null); onRefresh(); }}
          />
        )}
        {deletingItem && (
          <DeleteDialog
            submission={deletingItem}
            onClose={() => setDeletingItem(null)}
            onDeleted={() => { setDeletingItem(null); onRefresh(); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
