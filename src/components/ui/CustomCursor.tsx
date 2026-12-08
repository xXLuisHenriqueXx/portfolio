import { useEffect, useRef, useState } from "react";
import { gsap } from "@src/lib/gsap";
import { MEDIA_QUERIES } from "@src/constants/motion";

type CursorMode = "default" | "interactive" | "project";

/**
 * Subtle desktop-only custom cursor rendered exclusively outside the #home hero.
 *
 * Hero isolation guarantees:
 * - Never hides native cursor anywhere and never attaches listeners to #home.
 * - Immediately hides itself whenever pointer hovers over or enters #home rect.
 * - Completely skipped on touch/coarse devices and prefers-reduced-motion: reduce.
 */
const CustomCursor = () => {
  const [enabled, setEnabled] = useState(false);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const fineMq = window.matchMedia(MEDIA_QUERIES.finePointer);
    const reducedMq = window.matchMedia(MEDIA_QUERIES.reducedMotion);

    const update = () => {
      setEnabled(fineMq.matches && !reducedMq.matches);
    };

    update();
    fineMq.addEventListener("change", update);
    reducedMq.addEventListener("change", update);

    return () => {
      fineMq.removeEventListener("change", update);
      reducedMq.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    gsap.set([ring, dot], { xPercent: -50, yPercent: -50, opacity: 0 });

    const ringX = gsap.quickTo(ring, "x", { duration: 0.28, ease: "power3.out" });
    const ringY = gsap.quickTo(ring, "y", { duration: 0.28, ease: "power3.out" });
    const dotX = gsap.quickTo(dot, "x", { duration: 0.08, ease: "power2.out" });
    const dotY = gsap.quickTo(dot, "y", { duration: 0.08, ease: "power2.out" });

    let isVisible = false;
    let currentMode: CursorMode = "default";

    const setVisibility = (visible: boolean) => {
      if (visible === isVisible) return;
      isVisible = visible;
      gsap.to([ring, dot], {
        opacity: visible ? 1 : 0,
        duration: 0.18,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const setMode = (mode: CursorMode) => {
      if (mode === currentMode) return;
      currentMode = mode;

      if (mode === "project") {
        gsap.to(ring, {
          scale: 1.8,
          duration: 0.22,
          ease: "power3.out",
          overwrite: "auto",
        });
        gsap.to(dot, { scale: 0.6, duration: 0.2, overwrite: "auto" });
      } else if (mode === "interactive") {
        gsap.to(ring, {
          scale: 1.4,
          duration: 0.2,
          ease: "power3.out",
          overwrite: "auto",
        });
        gsap.to(dot, { scale: 0.8, duration: 0.18, overwrite: "auto" });
      } else {
        gsap.to(ring, {
          scale: 1,
          duration: 0.22,
          ease: "power3.out",
          overwrite: "auto",
        });
        gsap.to(dot, { scale: 1, duration: 0.2, overwrite: "auto" });
      }
    };

    const isInsideHero = (target: EventTarget | null, clientY: number) => {
      if (target instanceof Element && target.closest("#home")) {
        return true;
      }
      const hero = document.getElementById("home");
      if (!hero) return false;
      const rect = hero.getBoundingClientRect();
      return clientY >= rect.top && clientY <= rect.bottom;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") {
        setVisibility(false);
        return;
      }

      if (isInsideHero(event.target, event.clientY)) {
        setVisibility(false);
        return;
      }

      ringX(event.clientX);
      ringY(event.clientY);
      dotX(event.clientX);
      dotY(event.clientY);
      setVisibility(true);

      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('[data-cursor="project"]')) {
        setMode("project");
      } else if (
        target?.closest('a, button, [role="button"], input, textarea, select')
      ) {
        setMode("interactive");
      } else {
        setMode("default");
      }
    };

    const onPointerDown = () => {
      if (!isVisible) return;
      gsap.to(ring, { scale: 0.85, duration: 0.1, overwrite: "auto" });
    };

    const onPointerUp = () => {
      if (!isVisible) return;
      const nextScale =
        currentMode === "project" ? 1.8 : currentMode === "interactive" ? 1.4 : 1;
      gsap.to(ring, { scale: nextScale, duration: 0.18, overwrite: "auto" });
    };

    const onLeaveWindow = () => setVisibility(false);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("mouseleave", onLeaveWindow);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("mouseleave", onLeaveWindow);
      gsap.killTweensOf([ring, dot]);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-100">
      <div
        ref={ringRef}
        className="fixed top-0 left-0 size-8 rounded-full border border-primary/65 bg-primary/8 will-change-transform"
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 size-1.5 rounded-full bg-primary will-change-transform"
      />
    </div>
  );
};

export default CustomCursor;
