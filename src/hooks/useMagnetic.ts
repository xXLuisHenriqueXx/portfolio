import { useEffect, type RefObject } from "react";
import { MEDIA_QUERIES } from "@src/constants/motion";

interface UseMagneticOptions {
  enabled?: boolean;
  strength?: number;
  maxOffset?: number;
}

export function useMagnetic(
  ref: RefObject<HTMLElement | null>,
  { enabled = true, strength = 0.22, maxOffset = 6 }: UseMagneticOptions = {},
) {
  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;
    const el = ref.current;
    if (!el) return;

    // Never activate magnetic transforms inside the protected #home hero section
    if (el.closest("#home")) return;

    const finePointer = window.matchMedia(MEDIA_QUERIES.finePointer).matches;
    const reducedMotion = window.matchMedia(MEDIA_QUERIES.reducedMotion).matches;
    if (!finePointer || reducedMotion) return;

    let rafId: number | null = null;
    let targetX = 0;
    let targetY = 0;

    const applyTransform = () => {
      rafId = null;
      el.style.transform = `translate3d(${targetX.toFixed(2)}px, ${targetY.toFixed(2)}px, 0)`;
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const relX = event.clientX - (rect.left + rect.width / 2);
      const relY = event.clientY - (rect.top + rect.height / 2);

      targetX = Math.max(-maxOffset, Math.min(maxOffset, relX * strength));
      targetY = Math.max(-maxOffset, Math.min(maxOffset, relY * strength));

      if (rafId === null) {
        rafId = requestAnimationFrame(applyTransform);
      }
    };

    const handlePointerLeave = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      targetX = 0;
      targetY = 0;
      el.style.transform = "";
    };

    el.addEventListener("pointermove", handlePointerMove, { passive: true });
    el.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      el.removeEventListener("pointermove", handlePointerMove);
      el.removeEventListener("pointerleave", handlePointerLeave);
      el.style.transform = "";
    };
  }, [ref, enabled, strength, maxOffset]);
}
