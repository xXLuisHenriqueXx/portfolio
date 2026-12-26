import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ArrowUpRight, Copy, Mail } from "lucide-react";
import {
  Fastify,
  Nestjs,
  Nextdotjs,
  Nodedotjs,
  Postgresql,
  Prisma,
  React,
  TailwindCss,
  Typescript,
  Whatsapp,
} from "@thesvg/react";

import Header from "@src/components/ui/Header";
import { Button, buttonVariants } from "@src/components/ui/Button";
import { Separator } from "@src/components/ui/Separator";
import { OrbitingCircles } from "@src/components/ui/OrbitingCircles";
import LottieCheck from "@src/components/ui/LottieCheck";
import { gsap, useGSAP } from "@src/lib/gsap";
import { useScrollReveal } from "@src/hooks/useScrollReveal";
import { MEDIA_QUERIES, MOTION_STAGGER } from "@src/constants/motion";
import { cn } from "@src/lib/utils";
import FormEmail from "./FormEmail";
import QuickAccessButtons from "./QuickAccessButtons";

import {
  buildWhatsAppUrl,
  CONTACT_DATA,
} from "@src/static/data/Contact.data";
import { trackEvent } from "@src/utils/analytics";

const Contact = () => {
  const { t, i18n } = useTranslation();
  const { email, whatsapp, buttons } = CONTACT_DATA;
  const whatsappHref = whatsapp
    ? buildWhatsAppUrl(t("contact.whatsapp.prefill")) ?? whatsapp.href
    : null;
  const [copied, setCopied] = useState(false);
  const contentRef = useRef<HTMLDivElement | null>(null);

  useScrollReveal(contentRef, {
    selector: "[data-contact-reveal]",
    stagger: MOTION_STAGGER.list,
  });

  useGSAP(
    () => {
      const container = contentRef.current;
      if (!container) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: MEDIA_QUERIES.desktop,
          reducedMotion: MEDIA_QUERIES.reducedMotion,
        },
        (context) => {
          const { isDesktop, reducedMotion } = context.conditions ?? {};
          if (!isDesktop || reducedMotion) return;

          const layers: Array<{ selector: string; offset: number }> = [
            { selector: "[data-contact-orbit='outer']", offset: 34 },
            { selector: "[data-contact-orbit='inner']", offset: 18 },
            { selector: "[data-contact-orbit='core']", offset: 8 },
          ];

          layers.forEach(({ selector, offset }) => {
            gsap.fromTo(
              selector,
              { y: offset },
              {
                y: -offset,
                ease: "none",
                scrollTrigger: {
                  trigger: container,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.7,
                },
              },
            );
          });
        },
      );

      return () => mm.revert();
    },
    { scope: contentRef },
  );

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = email;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    trackEvent("email_copy", { location: "contact" });
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      id="contact"
      className="flex flex-col gap-y-10 items-center w-full py-24 px-6"
      aria-label={t("contact-a11y.section")}
    >
      <Header
        title={t("contact.header.title")}
        description={t("contact.header.description")}
      />

      <div
        ref={contentRef}
        className="relative flex flex-row items-center justify-center gap-x-8 w-full max-w-5xl"
      >
        <div className="relative flex flex-col items-center gap-y-5 w-full">
          {whatsappHref && (
            <>
              <div
                data-contact-reveal
                className="flex flex-col gap-2 w-full"
              >
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("whatsapp_click", {
                      location: "contact_primary_cta",
                      language: i18n.language,
                    })
                  }
                  className={cn(
                    buttonVariants({ variant: "default" }),
                    "w-full h-13 text-base font-semibold shadow-sm",
                  )}
                >
                  <Whatsapp variant="mono" aria-hidden className="size-5!" />
                  <span>{t("contact.whatsapp.cta")}</span>
                  <ArrowUpRight className="size-4" aria-hidden />
                </a>
                <p className="text-center text-xs text-foreground/65">
                  {t("contact.whatsapp.hint")}
                </p>
              </div>

              <div
                data-contact-reveal
                className="flex flex-row items-center justify-center gap-x-3 w-full"
              >
                <Separator className="flex-1" />
                <p className="shrink-0 text-xs text-foreground/60">
                  {t("contact.formDivider")}
                </p>
                <Separator className="flex-1" />
              </div>
            </>
          )}

          <div data-contact-reveal className="w-full">
            <FormEmail />
          </div>

          <div
            data-contact-reveal
            className="flex flex-row items-center justify-between gap-x-2 w-full px-4 py-2 border border-border rounded-full bg-card/60"
          >
            <div className="flex items-center gap-x-2 min-w-0">
              <Mail className="size-4 shrink-0 text-foreground/70" aria-hidden />
              <a
                href={`mailto:${email}`}
                onClick={() => trackEvent("email_click", { location: "contact" })}
                className="text-sm truncate select-all hover:text-primary transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
              >
                {email}
              </a>
            </div>

            <Button
              type="button"
              variant="ghost"
              className="h-8 px-3 text-xs shrink-0"
              onClick={handleCopyEmail}
              aria-label={t("contact.email.copy")}
            >
              {copied ? (
                <>
                  <LottieCheck size={16} className="text-primary" />
                  {t("contact.email.copied")}
                </>
              ) : (
                <>
                  <Copy className="size-4" aria-hidden />
                  {t("contact.email.copy")}
                </>
              )}
            </Button>
          </div>

          <div
            data-contact-reveal
            className="flex flex-row items-center justify-center gap-x-3 w-full max-w-xs"
          >
            <Separator className="flex-1" />
            <p className="shrink-0 text-xs text-foreground/60">
              {t("contact.socialDivider")}
            </p>
            <Separator className="flex-1" />
          </div>

          <div data-contact-reveal className="w-full">
            <QuickAccessButtons items={buttons} />
          </div>
        </div>

        <div
          data-contact-reveal
          className="relative hidden lg:flex flex-col items-center justify-center w-full h-125 overflow-hidden"
        >
          <div
            data-contact-orbit="core"
            aria-hidden="true"
            className="absolute size-24 rounded-full border border-border bg-card/60 flex items-center justify-center"
          >
            <span className="size-2.5 rounded-full bg-primary" />
          </div>

          <div
            data-contact-orbit="outer"
            className="absolute inset-0 flex items-center justify-center"
          >
            <OrbitingCircles iconSize={44} radius={200}>
              <React aria-hidden />
              <Typescript aria-hidden />
              <TailwindCss aria-hidden />
              <Nextdotjs aria-hidden />
              <Nodedotjs aria-hidden />
            </OrbitingCircles>
          </div>

          <div
            data-contact-orbit="inner"
            className="absolute inset-0 flex items-center justify-center"
          >
            <OrbitingCircles iconSize={36} radius={120} reverse speed={2}>
              <Fastify aria-hidden />
              <Nestjs aria-hidden />
              <Postgresql aria-hidden />
              <Prisma aria-hidden />
            </OrbitingCircles>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
