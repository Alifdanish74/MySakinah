export interface BenefitItem {
  no: number;
  label: string;
  timeline?: string;
  detail?: string;
  value: string;
}

export interface PackageBenefitGroup {
  label: string;
  items: BenefitItem[];
  total?: string;
}

export interface Package {
  id: string;
  name: string;
  yearlyFee: number;
  monthlyFee: string;
  dailyRate: string;
  eligibility: string;
  eligibilityAge: string;
  benefits: { label: string; value: string }[];
  benefitGroups: PackageBenefitGroup[];
  details: string[];
  totalManfaat: string;
}

export const notaPenting = [
  "Yuran ialah RM15 setahun bagi setiap peserta.",
  "Terbuka kepada ahli PERBEKAS dan PEJASMA, seorang pasangan dan anak-anak.",
  "Tiada had umur untuk peserta anak.",
];

export const packages: Package[] = [
  {
    id: "perbekas-rm15-setahun",
    name: "PERBEKAS RM15 setahun",
    yearlyFee: 15,
    monthlyFee: "Tidak berkenaan",
    dailyRate: "-",
    eligibility: "Ahli PERBEKAS atau PEJASMA, seorang pasangan dan anak-anak",
    eligibilityAge: "Tiada had umur untuk anak",
    benefits: [
      { label: "Pengurusan jenazah", value: "RM1,500 atau pengurusan lengkap" },
    ],
    benefitGroups: [
      {
        label: "Manfaat pengurusan jenazah",
        items: [
          {
            no: 1,
            label: "RM1,500 atau pengurusan jenazah lengkap",
            value: "RM1,500 atau pengurusan lengkap",
          },
        ],
      },
    ],
    details: [
      "Yuran RM15 setahun bagi setiap peserta",
      "Satu permohonan boleh merangkumi ahli dan keluarga",
      "Anak-anak tiada had umur",
    ],
    totalManfaat: "RM1,500 atau pengurusan lengkap",
  },
];
