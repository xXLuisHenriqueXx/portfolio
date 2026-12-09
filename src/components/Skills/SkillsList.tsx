import { useRef } from "react";
import { useTranslation } from "react-i18next";

import { gsap, ScrollTrigger, useGSAP, refreshScrollTrigger } from "@src/lib/gsap";
import {
  MEDIA_QUERIES,
  MOTION_DISTANCE,
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
  SCROLL_TRIGGER_DEFAULTS,
  getCappedStagger,
} from "@src/constants/motion";
import SkillCard from "./SkillCard";

import type { SkillsData } from "@src/static/data/Skills.data";

interface Props {
  data: SkillsData;
}

const SkillsList = ({ data }: Props) => {
  const { t } = useTranslation();
  const groupRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const container = groupRef.current;
      if (!container) return;

      const cards = Array.from(
        container.querySelectorAll<HTMLElement>("[data-skill-card]"),
      );
      const divider = container.querySelector<HTMLElement>("[data-skill-divider]");
      const heading = container.querySelector<HTMLElement>("[data-skill-heading]");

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

          const offsetY = isDesktop
            ? MOTION_DISTANCE.revealY
            : MOTION_DISTANCE.revealYMobile;

          if (heading) {
            gsap.fromTo(
              heading,
              { opacity: 0, y: offsetY * 0.6 },
              {
                opacity: 1,
                y: 0,
                duration: MOTION_DURATION.fast,
                ease: MOTION_EASE.enter,
                clearProps: "transform,opacity",
                scrollTrigger: {
                  trigger: container,
                  start: SCROLL_TRIGGER_DEFAULTS.start,
                  once: true,
                },
              },
            );
          }

          if (divider) {
            gsap.fromTo(
              divider,
              { scaleX: 0 },
              {
                scaleX: 1,
                duration: MOTION_DURATION.slow,
                ease: MOTION_EASE.enter,
                clearProps: "transform",
                scrollTrigger: {
                  trigger: container,
                  start: SCROLL_TRIGGER_DEFAULTS.start,
                  once: true,
                },
              },
            );
          }

          if (cards.length) {
            gsap.set(cards, { opacity: 0, y: offsetY });
            const triggers = ScrollTrigger.batch(cards, {
              start: SCROLL_TRIGGER_DEFAULTS.start,
              once: true,
              interval: 0.06,
              batchMax: isDesktop ? 8 : 4,
              onEnter: (elements) => {
                gsap.to(elements, {
                  opacity: 1,
                  y: 0,
                  duration: MOTION_DURATION.normal,
                  ease: MOTION_EASE.enter,
                  stagger: getCappedStagger(elements.length, MOTION_STAGGER.micro),
                  overwrite: "auto",
                  clearProps: "transform,opacity",
                });
              },
            });

            return () => {
              triggers.forEach((tr) => tr.kill());
              gsap.set(cards, { clearProps: "transform,opacity" });
            };
          }
        },
      );

      refreshScrollTrigger();

      return () => mm.revert();
    },
    { scope: groupRef },
  );

  return (
    <div ref={groupRef} className="flex flex-col gap-y-3 w-full">
      <div data-skill-heading className="flex flex-row items-center gap-x-2.5">
        <div className="p-2 bg-primary/10 border border-border rounded-lg text-primary">
          <data.icon className="size-4" aria-hidden />
        </div>
        <h3 className="shrink-0 text-sm font-semibold tracking-tight text-foreground">
          {t(data.title)}
        </h3>
        <span
          data-skill-divider
          className="w-full h-px origin-left bg-linear-to-r from-primary/60 to-transparent"
          aria-hidden="true"
        />
      </div>

      <ul className="relative flex flex-row gap-x-3 py-1 overflow-x-auto overflow-y-hidden">
        {data.items.map((item) => (
          <li key={item.name} data-skill-card className="shrink-0">
            <SkillCard data={item} />
          </li>
        ))}
      </ul>
    </div>
  );
};

export default SkillsList;
