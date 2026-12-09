import { getMalaysiaDateString, saveSubmissionToDatabase } from "@sakinah/ui";
import { perbekasEnquirySchema } from "@/lib/validations";
import { PERBEKAS_ANNUAL_FEE_PER_PERSON, PERBEKAS_PACKAGE_NAME } from "@/lib/pakej";

const MODULE_SLUG = "perbekas";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ success: false, error: "Permintaan borang tidak sah." }, { status: 400 });
  }

  const parsed = perbekasEnquirySchema.safeParse(body);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? "Sila semak maklumat borang.";
    return Response.json(
      { success: false, error: firstError, issues: parsed.error.issues },
      { status: 422 },
    );
  }

  const data = parsed.data;
  const participants: Array<{ nama: string; ic?: string; kategori: "AHLI" | "PASANGAN" | "ANAK" }> = [
    { nama: data.nama, ic: data.ic, kategori: "AHLI" },
  ];
  if (data.pasangan) {
    participants.push({ ...data.pasangan, kategori: "PASANGAN" });
  }
  participants.push(...data.anak.map((child) => ({ ...child, kategori: "ANAK" as const })));
  const applicationId = crypto.randomUUID();
  const totalFee = participants.length * PERBEKAS_ANNUAL_FEE_PER_PERSON;
  const submissionDate = getMalaysiaDateString();

  try {
    for (const [index, participant] of participants.entries()) {
      const result = await saveSubmissionToDatabase({
        module_slug: MODULE_SLUG,
        submitted_by: data.nama,
        form_data: {
          no: String(index + 1),
          nama: participant.nama,
          no_kp: participant.ic?.replace(/\D/g, "") || "-",
          umur: "-",
          kategori: participant.kategori,
          organisasi_ahli: data.organisasiAhli,
          no_ahli: data.noAhli || "-",
          no_telefon: data.telefon,
          alamat1: data.alamat || "-",
          alamat2: "-",
          alamat3: data.daerah || "-",
          poskod: data.poskod || "-",
          negeri: data.negeri || "-",
          namaWaris: data.namaWaris || "-",
          telefonWaris: data.telefonWaris || "-",
          hubunganWaris: data.hubunganWaris || "-",
          pakej: PERBEKAS_PACKAGE_NAME,
          yuran_tahunan_per_peserta: "RM 15.00",
          jumlah_yuran_permohonan: `RM ${totalFee.toFixed(2)}`,
          jumlah_peserta: participants.length,
          id_permohonan: applicationId,
          tarikh_daftar: submissionDate,
          utama: data.nama,
          namaPemohon: data.nama,
          statusKeahlian: "Permohonan diterima",
        },
      });

      if (!result.success) {
        console.error("[PERBEKAS Enquiry API] Failed to save participant", {
          applicationId,
          participantNumber: index + 1,
          error: result.error,
        });
        return Response.json(
          { success: false, error: "Permohonan tidak dapat disimpan sepenuhnya. Sila hubungi PERBEKAS sebelum menghantar semula." },
          { status: 502 },
        );
      }
    }

    return Response.json(
      {
        success: true,
        applicationId,
        count: participants.length,
        totalFee: `RM ${totalFee.toFixed(2)}`,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[PERBEKAS Enquiry API] Unexpected submission error", { applicationId, error });
    return Response.json(
      { success: false, error: "Permohonan tidak dapat dihantar buat masa ini. Sila cuba lagi." },
      { status: 500 },
    );
  }
}
