import { useRef } from "react";
import { useTranslation } from "react-i18next";

import { gsap, useGSAP } from "@src/lib/gsap";
import {
  MEDIA_QUERIES,
  MOTION_DISTANCE,
  MOTION_DURATION,
  MOTION_EASE,
  SCROLL_TRIGGER_DEFAULTS,
} from "@src/constants/motion";
import type { AboutTicket } from "@src/static/data/About.data";

interface Props {
  items: AboutTicket[];
}

function parseCounter(raw: string): { value: number; suffix: string } | null {
  const match = /^(\d+)(.*)$/.exec(raw.trim());
  if (!match) return null;
  return {
    value: Number.parseInt(match[1], 10),
    suffix: match[2] ?? "",
  };
}

const Ticket = ({ items }: Props) => {
  const { t } = useTranslation();
  const ticketRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const container = ticketRef.current;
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

          gsap.fromTo(
            container,
            {
              opacity: 0,
              y: isDesktop
                ? MOTION_DISTANCE.revealY
                : MOTION_DISTANCE.revealYMobile,
            },
            {
              opacity: 1,
              y: 0,
              duration: MOTION_DURATION.normal,
              ease: MOTION_EASE.enter,
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: container,
                start: SCROLL_TRIGGER_DEFAULTS.start,
                once: true,
              },
            },
          );

          const counters = container.querySelectorAll<HTMLElement>(
            "[data-counter-target]",
          );

          counters.forEach((el) => {
            const target = Number.parseInt(
              el.dataset.counterTarget ?? "0",
              10,
            );
            const suffix = el.dataset.counterSuffix ?? "";
            const state = { current: 0 };

            gsap.to(state, {
              current: target,
              duration: MOTION_DURATION.counter,
              ease: MOTION_EASE.enter,
              snap: { current: 1 },
              scrollTrigger: {
                trigger: container,
                start: SCROLL_TRIGGER_DEFAULTS.start,
                once: true,
              },
              onUpdate: () => {
                el.textContent = `${Math.round(state.current)}${suffix}`;
              },
              onComplete: () => {
                el.textContent = `${target}${suffix}`;
              },
            });
          });
        },
      );

      return () => mm.revert();
    },
    { scope: ticketRef },
  );

  return (
    <div
      ref={ticketRef}
      className="relative flex flex-row items-center justify-center gap-x-8 md:gap-x-12 w-full h-32 px-6 bg-primary text-primary-foreground rounded-3xl"
    >
      <span
        className="absolute -top-6 size-12 bg-background rounded-full"
        aria-hidden="true"
      />
      <span
        className="absolute -bottom-6 size-12 bg-background rounded-full"
        aria-hidden="true"
      />

      {items.map(({ title, subtitle }) => {
        const parsed = parseCounter(title);

        return (
          <div
            key={title}
            className="flex flex-1 flex-col items-center justify-center gap-y-0.5 text-center"
          >
            <strong
              data-counter-target={parsed ? parsed.value : undefined}
              data-counter-suffix={parsed ? parsed.suffix : undefined}
              className="text-3xl md:text-4xl font-bold tabular-nums tracking-tight"
            >
              {title}
            </strong>
            <p className="text-xs md:text-sm font-medium text-primary-foreground/85">
              {t(subtitle)}
            </p>
          </div>
        );
      })}
    </div>
  );
};

export default Ticket;
