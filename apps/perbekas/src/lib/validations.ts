import { z } from "zod";

const perbekasParticipantSchema = z.object({
  nama: z.string().trim().min(2, "Nama penuh diperlukan").max(100, "Nama terlalu panjang"),
  ic: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || value.replace(/\D/g, "").length === 12, "No. kad pengenalan mestilah 12 digit"),
});

export const perbekasEnquirySchema = z.object({
  nama: z.string().trim().min(2, "Nama ahli utama diperlukan").max(100, "Nama terlalu panjang"),
  ic: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || value.replace(/\D/g, "").length === 12, "No. kad pengenalan mestilah 12 digit"),
  organisasiAhli: z.enum(["PERBEKAS", "PEJASMA"], {
    error: "Sila pilih organisasi keahlian",
  }),
  noAhli: z.string().trim().max(50).optional().default(""),
  telefon: z.preprocess(
    (value) => typeof value === "string" ? value.replace(/\D/g, "") : value,
    z.string().regex(/^\d{9,16}$/, "No. telefon tidak sah"),
  ),
  alamat: z.string().trim().max(300).optional().default(""),
  daerah: z.string().trim().max(100).optional().default(""),
  poskod: z.string().trim().regex(/^\d{0,5}$/, "Poskod tidak sah").optional().default(""),
  negeri: z.string().trim().max(100).optional().default(""),
  namaWaris: z.string().trim().max(100).optional().default(""),
  telefonWaris: z.preprocess(
    (value) => typeof value === "string" ? value.replace(/[\s-]/g, "") : value,
    z.string().max(16, "No. telefon waris tidak sah").optional().default(""),
  ),
  hubunganWaris: z.string().trim().max(100).optional().default(""),
  pasangan: perbekasParticipantSchema.optional(),
  anak: z.array(perbekasParticipantSchema).default([]),
  persetujuan: z.boolean().refine(Boolean, "Persetujuan pemohon diperlukan"),
});

export type PerbekasEnquiryData = z.infer<typeof perbekasEnquirySchema>;
