import React, { useEffect, useRef, useState } from "react";
import { gsap, SplitText as GSAPSplitText, useGSAP } from "@src/lib/gsap";
import {
  MEDIA_QUERIES,
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
  SCROLL_TRIGGER_DEFAULTS,
  getCappedStagger,
} from "@src/constants/motion";

export interface SplitTextProps {
  text: string;
  className?: string;
  stagger?: number;
  duration?: number;
  ease?: string;
  splitType?: "words" | "lines";
  start?: string;
  tag?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span";
}

const SplitText: React.FC<SplitTextProps> = ({
  text,
  className = "",
  stagger = MOTION_STAGGER.words,
  duration = MOTION_DURATION.normal,
  ease = MOTION_EASE.enter,
  splitType = "words",
  start = SCROLL_TRIGGER_DEFAULTS.start,
  tag = "h2",
}) => {
  const ref = useRef<HTMLElement | null>(null);
  const [fontsLoaded, setFontsLoaded] = useState<boolean>(() => {
    if (typeof document === "undefined") return true;
    return document.fonts.status === "loaded";
  });

  useEffect(() => {
    if (fontsLoaded || typeof document === "undefined") return;
    let active = true;
    document.fonts.ready.then(() => {
      if (active) setFontsLoaded(true);
    });
    return () => {
      active = false;
    };
  }, [fontsLoaded]);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !text || !fontsLoaded) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          reducedMotion: MEDIA_QUERIES.reducedMotion,
          normalMotion: "(prefers-reduced-motion: no-preference)",
        },
        (context) => {
          if (context.conditions?.reducedMotion) return;

          const splitInstance = new GSAPSplitText(el, {
            type: splitType,
            mask: splitType,
            autoSplit: splitType === "lines",
            linesClass: "split-line",
            wordsClass: "split-word",
            onSplit: (self: GSAPSplitText) => {
              const targets =
                splitType === "lines" ? self.lines : self.words;
              if (!targets.length) return;

              return gsap.fromTo(
                targets,
                { yPercent: 105, opacity: 0 },
                {
                  yPercent: 0,
                  opacity: 1,
                  duration,
                  ease,
                  stagger: getCappedStagger(targets.length, stagger),
                  clearProps: "transform,opacity",
                  scrollTrigger: {
                    trigger: el,
                    start,
                    once: true,
                    fastScrollEnd: true,
                  },
                },
              );
            },
          });

          return () => {
            splitInstance.revert();
          };
        },
      );

      return () => {
        mm.revert();
      };
    },
    {
      dependencies: [text, stagger, duration, ease, splitType, start, fontsLoaded],
      scope: ref,
      revertOnUpdate: true,
    },
  );

  const Tag = tag;
  return (
    <Tag
      ref={ref as React.Ref<never>}
      className={className}
    >
      {text}
    </Tag>
  );
};

export default SplitText;
