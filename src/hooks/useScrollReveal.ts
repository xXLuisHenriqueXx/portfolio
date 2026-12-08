import type { RefObject } from "react";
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

interface UseScrollRevealOptions {
  selector?: string;
  stagger?: number;
  duration?: number;
  y?: number;
  start?: string;
  batch?: boolean;
  dependencies?: unknown[];
}

export function useScrollReveal(
  containerRef: RefObject<HTMLElement | null>,
  {
    selector = "[data-reveal]",
    stagger = MOTION_STAGGER.list,
    duration = MOTION_DURATION.normal,
    y,
    start = SCROLL_TRIGGER_DEFAULTS.start,
    batch = false,
    dependencies = [],
  }: UseScrollRevealOptions = {},
) {
  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      const targets = Array.from(container.querySelectorAll<HTMLElement>(selector));
      if (!targets.length) return;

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

          const offsetY =
            y ?? (isDesktop ? MOTION_DISTANCE.revealY : MOTION_DISTANCE.revealYMobile);

          if (batch) {
            gsap.set(targets, { opacity: 0, y: offsetY });

            const triggers = ScrollTrigger.batch(targets, {
              start,
              once: true,
              interval: 0.08,
              batchMax: isDesktop ? 6 : 3,
              onEnter: (elements) => {
                gsap.to(elements, {
                  opacity: 1,
                  y: 0,
                  duration,
                  ease: MOTION_EASE.enter,
                  stagger: getCappedStagger(elements.length, stagger),
                  overwrite: "auto",
                  clearProps: "transform,opacity",
                });
              },
            });

            return () => {
              triggers.forEach((trigger) => trigger.kill());
              gsap.set(targets, { clearProps: "transform,opacity" });
            };
          }

          gsap.fromTo(
            targets,
            { opacity: 0, y: offsetY },
            {
              opacity: 1,
              y: 0,
              duration,
              ease: MOTION_EASE.enter,
              stagger: getCappedStagger(targets.length, stagger),
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: container,
                start,
                once: true,
              },
            },
          );
        },
      );

      refreshScrollTrigger();

      return () => {
        mm.revert();
      };
    },
    { scope: containerRef, dependencies, revertOnUpdate: true },
  );
}
