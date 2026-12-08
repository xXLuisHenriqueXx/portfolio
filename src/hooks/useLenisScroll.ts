import { useEffect } from "react";
import { MEDIA_QUERIES } from "@src/constants/motion";
import { registerLenisInstance } from "@src/utils/scrollToSection";

/**
 * Lazily enables Lenis smooth scrolling ONLY outside the #home hero section,
 * on fine-pointer desktop devices, and when prefers-reduced-motion is not set.
 *
 * Hero isolation guarantees:
 * - `prevent` returns true for any node inside `#home`, so Lenis never intercepts
 *   wheel or pointer events while interacting with the pendulum.
 * - `syncTouch: false` preserves native touch behavior.
 * - The Lenis rAF loop automatically stops while `#home` dominates the viewport,
 *   leaving 100% of frame budget to the hero pendulum physics.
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
    let heroObserver: IntersectionObserver | null = null;
    let isHeroDominant = true;

    const stopRaf = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const startRaf = () => {
      if (rafId !== null || !lenisInstance || isHeroDominant || cancelled) {
        return;
      }

      const tick = (time: number) => {
        if (!lenisInstance || isHeroDominant || cancelled) {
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

      const [{ default: Lenis }] = await Promise.all([import("lenis")]);
      if (cancelled) return;

      const lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        syncTouch: false,
        prevent: (node) => Boolean(node.closest("#home")),
      });

      lenisInstance = lenis;
      registerLenisInstance(lenis);

      const syncScrollTrigger = async () => {
        try {
          const { ScrollTrigger } = await import("gsap/ScrollTrigger");
          lenis.on("scroll", () => {
            ScrollTrigger.update();
          });
        } catch {
          // ScrollTrigger not loaded yet; safe to ignore
        }
      };
      void syncScrollTrigger();

      const heroEl = document.getElementById("home");
      if (heroEl) {
        heroObserver = new IntersectionObserver(
          (entries) => {
            const entry = entries[0];
            if (!entry) return;
            // Pause Lenis while more than 35% of #home is visible
            const heroVisible = entry.intersectionRatio > 0.35;
            isHeroDominant = heroVisible;
            if (heroVisible) {
              lenis.stop();
              stopRaf();
            } else {
              lenis.start();
              startRaf();
            }
          },
          { threshold: [0, 0.35, 0.6] },
        );
        heroObserver.observe(heroEl);
      } else {
        isHeroDominant = false;
        startRaf();
      }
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

    let idleHandle: number | null = null;
    let timeoutHandle: ReturnType<typeof setTimeout> | null = null;

    if ("requestIdleCallback" in window) {
      idleHandle = window.requestIdleCallback(() => void init(), {
        timeout: 1200,
      });
    } else {
      timeoutHandle = setTimeout(() => void init(), 400);
    }

    return () => {
      cancelled = true;
      if (idleHandle !== null && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== null) clearTimeout(timeoutHandle);
      stopRaf();
      heroObserver?.disconnect();
      lenisInstance?.destroy();
      lenisInstance = null;
      registerLenisInstance(null);
      reducedMq.removeEventListener("change", handlePreferenceChange);
      finePointerMq.removeEventListener("change", handlePreferenceChange);
    };
  }, []);
}
