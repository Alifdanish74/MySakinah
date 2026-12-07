// File: src/data/navigation.ts
import { SECTION_IDS } from "@/lib/constants";

export interface NavItem {
  label: string;
  href: string;
  icon: string; // Lucide icon name for mobile nav
}

export const desktopNavItems: NavItem[] = [
  { label: "Utama", href: "/#utama", icon: "Home" },
  { label: "Tentang PERBEKAS", href: "/#sejarah", icon: "Building2" },
  { label: "Keahlian", href: "/#pakej", icon: "Shield" },
  { label: "Hubungi", href: "/#hubungi", icon: "PhoneCall" },
];

export const mobileNavItems: NavItem[] = [
  { label: "Utama", href: "/#utama", icon: "Home" },
  { label: "Keahlian", href: "/#pakej", icon: "Shield" },
  { label: "Hubungi", href: "/#hubungi", icon: "PhoneCall" },
];
