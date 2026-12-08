import { z } from "zod";
import type { TFunction } from "i18next";

export function createContactSchema(t: TFunction) {
  return z.object({
    title: z
      .string()
      .trim()
      .min(1, t("contact.validation.titleRequired"))
      .max(50, t("contact.validation.titleMax")),
    name: z
      .string()
      .trim()
      .min(1, t("contact.validation.nameRequired"))
      .max(50, t("contact.validation.nameMax")),
    message: z
      .string()
      .trim()
      .min(1, t("contact.validation.messageRequired"))
      .max(1000, t("contact.validation.messageMax")),
  });
}

export type ContactFormValues = z.infer<ReturnType<typeof createContactSchema>>;
