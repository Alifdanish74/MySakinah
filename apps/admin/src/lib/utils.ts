// File: src/lib/utils.ts
// Utility functions for age calculation, address parsing, and mobile formatting

/**
 * Calculates age based on Malaysian MyKad / IC number (YYMMDD-PB-###G format or digits).
 * Handles century detection (19xx vs 20xx) and exact birth date comparison.
 */
export function calculateAgeFromIC(ic?: string): string | null {
  if (!ic) return null;
  const clean = ic.replace(/\D/g, "");
  if (clean.length < 6) return null;

  const yy = parseInt(clean.substring(0, 2), 10);
  const mm = parseInt(clean.substring(2, 4), 10);
  const dd = parseInt(clean.substring(4, 6), 10);

  if (isNaN(yy) || isNaN(mm) || isNaN(dd) || mm < 1 || mm > 12 || dd < 1 || dd > 31) {
    return null;
  }

  const today = new Date();
  const currentYear = today.getFullYear();
  const currentYY = currentYear % 100; // e.g., 26 for year 2026

  // If 2-digit year is greater than current 2-digit year, person was born in 19xx, else 20xx
  const fullBirthYear = yy > currentYY ? 1900 + yy : 2000 + yy;

  let age = currentYear - fullBirthYear;

  // Check if birthday has occurred yet this year
  const currentMonth = today.getMonth() + 1; // 1-12
  const currentDay = today.getDate(); // 1-31

  if (currentMonth < mm || (currentMonth === mm && currentDay < dd)) {
    age--;
  }

  if (age < 0 || age > 120) return null;
  return age.toString();
}

/**
 * Returns formatted Umur (Age).
 * Uses explicit form_data.umur if provided and valid.
 * Otherwise fallback to auto-calculating age from IC / MyKad.
 */
export function getUmurDisplay(fd: Record<string, any>): string {
  if (fd.umur && fd.umur !== "-" && fd.umur !== "—" && String(fd.umur).trim() !== "") {
    return String(fd.umur).trim();
  }
  if (fd.age && fd.age !== "-" && fd.age !== "—" && String(fd.age).trim() !== "") {
    return String(fd.age).trim();
  }
  const calculated = calculateAgeFromIC(fd.no_kp || fd.ic || fd.no_ic || fd.ic_number);
  return calculated || "N/A";
}

/**
 * Returns formatted street / building address (Alamat).
 * Combines alamat1, alamat2, alamat3 into a clean string.
 */
export function getAlamatDisplay(fd: Record<string, any>): string {
  const parts = [fd.alamat1, fd.alamat2, fd.alamat3]
    .filter((p) => p && String(p).trim() !== "" && p !== "-" && p !== "—")
    .map((p) => String(p).trim());

  if (parts.length > 0) return parts.join(", ");
  if (fd.alamat && fd.alamat !== "-" && fd.alamat !== "—") return String(fd.alamat).trim();
  if (fd.address && fd.address !== "-" && fd.address !== "—") return String(fd.address).trim();
  return "N/A";
}

/**
 * Returns Poskod (Postal code).
 */
export function getPoskodDisplay(fd: Record<string, any>): string {
  if (fd.poskod && fd.poskod !== "-" && fd.poskod !== "—" && String(fd.poskod).trim() !== "") {
    return String(fd.poskod).trim();
  }
  if (fd.postcode && fd.postcode !== "-" && fd.postcode !== "—" && String(fd.postcode).trim() !== "") {
    return String(fd.postcode).trim();
  }
  // Try extracting 5-digit postal code from full address string if available
  const fullAddr = [fd.alamat1, fd.alamat2, fd.alamat, fd.address].filter(Boolean).join(" ");
  const match = fullAddr.match(/\b\d{5}\b/);
  if (match) return match[0];

  return "N/A";
}

/**
 * Returns Negeri (State).
 */
export function getNegeriDisplay(fd: Record<string, any>): string {
  if (fd.negeri && fd.negeri !== "-" && fd.negeri !== "—" && String(fd.negeri).trim() !== "") {
    return String(fd.negeri).trim();
  }
  if (fd.state && fd.state !== "-" && fd.state !== "—" && String(fd.state).trim() !== "") {
    return String(fd.state).trim();
  }
  return "N/A";
}

export interface KohasilSalaryDeductionData {
  noGaji: string;
  jabatanCawangan: string;
  noAkaunBank: string;
  namaBank: string;
}

function objectValue(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
}

export function getKohasilSalaryDeductionData(fd: Record<string, unknown>): KohasilSalaryDeductionData {
  const receiptAuthorization = objectValue(objectValue(fd.receiptData).salaryDeductionAuthorization);
  const authorization = { ...receiptAuthorization, ...objectValue(fd.potonganGaji) };
  const namaBank = authorization.namaBank === "Lain-lain"
    ? authorization.namaBankLain || authorization.namaBank
    : authorization.namaBank ?? authorization.namaBankLain;

  return {
    noGaji: String(authorization.noGaji ?? ""),
    jabatanCawangan: String(authorization.jabatanCawangan ?? ""),
    noAkaunBank: String(authorization.noAkaunBank ?? ""),
    namaBank: String(namaBank ?? ""),
  };
}

/**
 * Formats a Malaysian IC / MyKad number as xxxxxx-xx-xxxx.
 * Strips any existing non-digits before formatting.
 * Returns the original value untouched if it doesn't have 12 digits.
 */
export function formatIC(value?: string): string {
  if (!value) return "N/A";
  const digits = value.replace(/\D/g, "");
  if (digits.length !== 12) return value; // leave unrecognised values as-is
  return `${digits.slice(0, 6)}-${digits.slice(6, 8)}-${digits.slice(8)}`;
}

/**
 * Formats a Malaysian phone number as xxx-xxxxxxxx.
 * Strips any existing non-digits before formatting.
 */
export function formatPhone(value?: string): string {
  if (!value) return "N/A";
  const digits = value.replace(/\D/g, "");
  // 11-digit: xxx-xxxxxxxx  (e.g. 011-12345678)
  if (digits.length === 11) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  // 10-digit: xxx-xxxxxxx   (e.g. 012-3456789)
  if (digits.length === 10) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  // 9-digit landline: xx-xxxxxxx
  if (digits.length === 9) return `${digits.slice(0, 2)}-${digits.slice(2)}`;
  return value; // leave unrecognised values as-is
}
