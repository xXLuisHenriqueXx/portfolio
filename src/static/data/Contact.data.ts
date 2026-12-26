import type { ComponentType } from "react";
import { Github, Linkedin, Whatsapp, type SvgIconProps } from "@thesvg/react";

export type ContactButtonChannel = "github" | "linkedin" | "whatsapp";

export interface ContactButton {
  id: ContactButtonChannel;
  name: string;
  icon: ComponentType<SvgIconProps>;
  href: string;
}

interface ContactData {
  email: string;
  whatsapp: ContactButton | null;
  buttons: ContactButton[];
}

function normalizeWhatsAppNumber(raw?: string): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 10) return null;
  // Brazilian local numbers (DDD + 8 or 9 digits) require country code 55 on wa.me
  if (digits.length === 10 || digits.length === 11) {
    return `55${digits}`;
  }
  return digits;
}

const normalizedPhone = normalizeWhatsAppNumber(
  import.meta.env.VITE_PHONE_NUMBER,
);
const defaultMessage =
  "Olá! Vim pelo seu portfólio e gostaria de conversar sobre um projeto ou orçamento de desenvolvimento.";

export function buildWhatsAppUrl(text: string): string | null {
  if (!normalizedPhone) return null;
  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(text)}`;
}

const socialButtons: ContactButton[] = [
  {
    id: "github",
    name: "GitHub",
    icon: Github,
    href: "https://github.com/xXLuisHenriqueXx",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    icon: Linkedin,
    href: "https://www.linkedin.com/in/luis-henrique-cardoso-a2b833269/",
  },
];

const whatsappButton: ContactButton | null = normalizedPhone
  ? {
      id: "whatsapp",
      name: "WhatsApp",
      icon: Whatsapp,
      href: `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(defaultMessage)}`,
    }
  : null;

export const CONTACT_DATA: ContactData = {
  email: "luishenri567@gmail.com",
  whatsapp: whatsappButton,
  buttons: socialButtons,
};
