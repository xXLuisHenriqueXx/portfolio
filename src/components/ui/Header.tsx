import { useRef } from "react";
import { gsap, useGSAP } from "@src/lib/gsap";
import {
  MEDIA_QUERIES,
  MOTION_DISTANCE,
  MOTION_DURATION,
  MOTION_EASE,
  SCROLL_TRIGGER_DEFAULTS,
} from "@src/constants/motion";
import SplitText from "./SplitText";

interface Props {
  title: string;
  description: string;
}

const Header = ({ title, description }: Props) => {
  const headerRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      const container = headerRef.current;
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

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: container,
              start: SCROLL_TRIGGER_DEFAULTS.start,
              once: true,
            },
          });

          tl.fromTo(
            "[data-header-line]",
            { scaleX: 0, opacity: 0 },
            {
              scaleX: 1,
              opacity: 1,
              duration: MOTION_DURATION.normal,
              ease: MOTION_EASE.enter,
              clearProps: "transform,opacity",
            },
            0.12,
          ).fromTo(
            "[data-header-desc]",
            {
              opacity: 0,
              y: isDesktop
                ? MOTION_DISTANCE.revealY * 0.6
                : MOTION_DISTANCE.revealYMobile,
            },
            {
              opacity: 1,
              y: 0,
              duration: MOTION_DURATION.normal,
              ease: MOTION_EASE.enter,
              clearProps: "transform,opacity",
            },
            0.2,
          );
        },
      );

      return () => mm.revert();
    },
    { scope: headerRef },
  );

  return (
    <header
      ref={headerRef}
      className="flex flex-col items-center gap-y-4 text-center"
    >
      <div className="flex flex-col items-center gap-y-2">
        <SplitText
          tag="h2"
          text={title}
          splitType="words"
          className="text-3xl md:text-4xl font-semibold tracking-tight"
        />
        <div
          data-header-line
          className="w-16 h-1 origin-left bg-linear-to-r from-primary to-primary/20 rounded-full"
          aria-hidden="true"
        />
      </div>

      <p
        data-header-desc
        className="w-full max-w-xl text-sm md:text-base text-foreground/75"
      >
        {description}
      </p>
    </header>
  );
};

export default Header;
