import { useRef } from "react";
import { useTranslation } from "react-i18next";

import type { AboutCertificate } from "@src/static/data/About.data";
import { Card } from "../ui/Card";
import { gsap, useGSAP } from "@src/lib/gsap";
import { useScrollReveal } from "@src/hooks/useScrollReveal";
import { MEDIA_QUERIES, MOTION_STAGGER } from "@src/constants/motion";

interface Props {
  items: AboutCertificate[];
}

const Certificates = ({ items }: Props) => {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement | null>(null);

  useScrollReveal(containerRef, {
    selector: "[data-reveal-cert]",
    stagger: MOTION_STAGGER.list,
  });

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: MEDIA_QUERIES.desktop,
          isMobile: MEDIA_QUERIES.mobile,
          reducedMotion: MEDIA_QUERIES.reducedMotion,
        },
        (context) => {
          const { isDesktop, reducedMotion } = context.conditions ?? {};
          if (reducedMotion) return;

          const shift = isDesktop ? 8 : 5;
          gsap.fromTo(
            "[data-cert-badge]",
            { y: shift },
            {
              y: -shift,
              ease: "none",
              scrollTrigger: {
                trigger: container,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.5,
              },
            },
          );
        },
      );

      return () => mm.revert();
    },
    { scope: containerRef },
  );

  return (
    <div ref={containerRef} className="flex flex-col gap-y-3">
      <h2 className="text-sm font-semibold text-foreground/85">
        {t("about.certificates.title")}
      </h2>

      <div className="flex flex-col gap-y-3">
        {items.map(({ image, name, duration, description }) => (
          <Card
            key={name}
            data-reveal-cert
            className="flex flex-col sm:flex-row items-center gap-4 p-4 md:p-5 rounded-3xl border border-border transition-[transform,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-primary/40 motion-reduce:transition-none"
          >
            <div className="size-24 shrink-0 overflow-hidden flex items-center justify-center">
              <img
                data-cert-badge
                className="size-24 object-contain transition-transform duration-300 ease-out group-hover/card:scale-105 motion-reduce:transition-none"
                src={image}
                alt={t(name)}
                loading="lazy"
                decoding="async"
                width={96}
                height={96}
              />
            </div>

            <div className="flex flex-col items-center sm:items-start gap-y-1 text-center sm:text-left">
              <h3 className="text-sm md:text-base font-semibold text-foreground">
                {t(name)}
              </h3>
              <p className="text-xs font-medium text-primary tabular-nums">
                {duration}
              </p>
              <p className="text-xs md:text-sm text-foreground/75 leading-relaxed">
                {t(description)}
              </p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Certificates;
