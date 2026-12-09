export const MOTION_DURATION = {
  instant: 0.12,
  fast: 0.22,
  normal: 0.48,
  slow: 0.68,
  counter: 1.1,
} as const;

export const MOTION_EASE = {
  // GSAP string eases
  enter: "power3.out",
  exit: "power2.in",
  smooth: "power2.inOut",
  snap: "power4.out",

  // Motion (Framer) cubic-bezier curves
  enterCurve: [0.22, 1, 0.36, 1] as const,
  exitCurve: [0.4, 0, 1, 1] as const,
  smoothCurve: [0.4, 0, 0.2, 1] as const,

  // Tactile spring for declarative UI overlays and shared layout indicators
  tactileSpring: {
    type: "spring" as const,
    stiffness: 400,
    damping: 34,
    mass: 0.8,
  },
} as const;

export const MOTION_STAGGER = {
  micro: 0.04,
  list: 0.065,
  cards: 0.08,
  words: 0.045,
  maxTotal: 0.38,
} as const;

export const MOTION_DISTANCE = {
  revealY: 22,
  revealYMobile: 12,
  slideX: 24,
  parallaxPercent: 10,
} as const;

export const SCROLL_TRIGGER_DEFAULTS = {
  start: "top 86%",
  once: true,
} as const;

export const MEDIA_QUERIES = {
  desktop: "(min-width: 1024px)",
  mobile: "(max-width: 1023px)",
  finePointer: "(hover: hover) and (pointer: fine)",
  reducedMotion: "(prefers-reduced-motion: reduce)",
} as const;

export function getCappedStagger(count: number, baseStagger: number): number {
  if (count <= 1) return 0;
  return Math.min(baseStagger, MOTION_STAGGER.maxTotal / (count - 1));
}
