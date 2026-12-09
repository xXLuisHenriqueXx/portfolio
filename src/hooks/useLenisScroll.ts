import { useEffect } from "react";
import { MEDIA_QUERIES } from "@src/constants/motion";
import { registerLenisInstance } from "@src/utils/scrollToSection";

/**
 * Enables Lenis smooth momentum scrolling across the ENTIRE site on desktop
 * fine-pointer devices (disabled when prefers-reduced-motion: reduce).
 *
 * Hero pendulum protection:
 * - `syncTouch: false` keeps native touch scrolling and pendant touch-action untouched.
 * - `prevent` excludes `#home svg` (the draggable pendulum pendant) and open `[role="dialog"]`
 *   modals so pointer/wheel interactions there remain 100% native.
 * - Syncs directly with GSAP `ScrollTrigger.update()` on every Lenis scroll frame.
 */
export function useLenisScroll() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const reducedMq = window.matchMedia(MEDIA_QUERIES.reducedMotion);
    const finePointerMq = window.matchMedia(MEDIA_QUERIES.finePointer);

    if (reducedMq.matches || !finePointerMq.matches) return;

    let cancelled = false;
    let rafId: number | null = null;
    let lenisInstance: import("lenis").default | null = null;
    let scrollTriggerUpdate: (() => void) | null = null;

    const stopRaf = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const startRaf = () => {
      if (rafId !== null || !lenisInstance || cancelled) return;

      const tick = (time: number) => {
        if (!lenisInstance || cancelled) {
          stopRaf();
          return;
        }
        lenisInstance.raf(time);
        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
    };

    const init = async () => {
      if (cancelled) return;

      const { default: Lenis } = await import("lenis");
      if (cancelled) return;

      const lenis = new Lenis({
        lerp: 0.08,
        wheelMultiplier: 1.15,
        smoothWheel: true,
        syncTouch: false,
        prevent: (node) =>
          Boolean(node.closest("#home svg")) ||
          Boolean(node.closest('[role="dialog"]')),
      });

      lenisInstance = lenis;
      registerLenisInstance(lenis);

      lenis.on("scroll", () => {
        scrollTriggerUpdate?.();
      });

      // Lazily attach ScrollTrigger.update once GSAP chunk loads
      void import("@src/lib/gsap")
        .then(({ notifyScrollTriggerUpdate }) => {
          if (!cancelled) {
            scrollTriggerUpdate = notifyScrollTriggerUpdate;
          }
        })
        .catch(() => {
          // Ignore if GSAP chunk is unavailable
        });

      startRaf();
    };

    const handlePreferenceChange = () => {
      if (reducedMq.matches || !finePointerMq.matches) {
        stopRaf();
        lenisInstance?.destroy();
        lenisInstance = null;
        registerLenisInstance(null);
      }
    };

    reducedMq.addEventListener("change", handlePreferenceChange);
    finePointerMq.addEventListener("change", handlePreferenceChange);

    // Defer briefly so first paint is never blocked, then activate smoothly across the whole page
    const timeoutHandle = setTimeout(() => void init(), 120);

    return () => {
      cancelled = true;
      clearTimeout(timeoutHandle);
      stopRaf();
      lenisInstance?.destroy();
      lenisInstance = null;
      registerLenisInstance(null);
      reducedMq.removeEventListener("change", handlePreferenceChange);
      finePointerMq.removeEventListener("change", handlePreferenceChange);
    };
  }, []);
}
