import { useEffect, useRef, useState } from "react";
import { gsap } from "@src/lib/gsap";
import { MEDIA_QUERIES } from "@src/constants/motion";

type CursorMode = "default" | "interactive" | "project";

const CURSOR_ATTR = "data-custom-cursor";

/**
 * Desktop-only custom cursor rendered exclusively outside the #home hero.
 *
 * Hero isolation guarantees:
 * - Never attaches listeners to #home and never hides native cursor over #home.
 * - Toggles `data-custom-cursor="active"` on `<html>` only while the pointer is
 *   outside `#home` (and outside text inputs), preventing dual cursors while
 *   keeping the pendulum's native grab/grabbing cursors completely untouched.
 * - Completely disabled on touch/coarse devices and prefers-reduced-motion: reduce.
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
    const root = document.documentElement;
    if (!enabled) {
      root.removeAttribute(CURSOR_ATTR);
      return;
    }

    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    gsap.set([ring, dot], { xPercent: -50, yPercent: -50, opacity: 0 });

    const ringX = gsap.quickTo(ring, "x", { duration: 0.22, ease: "power3.out" });
    const ringY = gsap.quickTo(ring, "y", { duration: 0.22, ease: "power3.out" });
    const dotX = gsap.quickSetter(dot, "x", "px");
    const dotY = gsap.quickSetter(dot, "y", "px");

    let isVisible = false;
    let currentMode: CursorMode = "default";
    let lastClientX = -999;
    let lastClientY = -999;

    const setVisibility = (visible: boolean) => {
      if (visible === isVisible) return;
      isVisible = visible;
      if (visible) {
        root.setAttribute(CURSOR_ATTR, "active");
      } else {
        root.removeAttribute(CURSOR_ATTR);
      }
      gsap.to([ring, dot], {
        opacity: visible ? 1 : 0,
        duration: 0.14,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const setMode = (mode: CursorMode) => {
      if (mode === currentMode) return;
      currentMode = mode;

      if (mode === "project") {
        gsap.to(ring, {
          scale: 1.75,
          duration: 0.2,
          ease: "power3.out",
          overwrite: "auto",
        });
        gsap.to(dot, { scale: 0.65, duration: 0.16, overwrite: "auto" });
      } else if (mode === "interactive") {
        gsap.to(ring, {
          scale: 1.38,
          duration: 0.18,
          ease: "power3.out",
          overwrite: "auto",
        });
        gsap.to(dot, { scale: 0.8, duration: 0.16, overwrite: "auto" });
      } else {
        gsap.to(ring, {
          scale: 1,
          duration: 0.2,
          ease: "power3.out",
          overwrite: "auto",
        });
        gsap.to(dot, { scale: 1, duration: 0.16, overwrite: "auto" });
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

    const isTextInput = (target: EventTarget | null) =>
      target instanceof Element && Boolean(target.closest("input, textarea"));

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") {
        setVisibility(false);
        return;
      }

      lastClientX = event.clientX;
      lastClientY = event.clientY;

      if (isInsideHero(event.target, event.clientY) || isTextInput(event.target)) {
        setVisibility(false);
        return;
      }

      // Snap position immediately on first appearance so it never flies in from (0,0)
      if (!isVisible) {
        gsap.set(ring, { x: event.clientX, y: event.clientY });
      } else {
        ringX(event.clientX);
        ringY(event.clientY);
      }
      dotX(event.clientX);
      dotY(event.clientY);
      setVisibility(true);

      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('[data-cursor="project"]')) {
        setMode("project");
      } else if (target?.closest('a, button, [role="button"], select')) {
        setMode("interactive");
      } else {
        setMode("default");
      }
    };

    let scrollRafId: number | null = null;
    const onScroll = () => {
      if (lastClientY < 0 || scrollRafId !== null) return;
      scrollRafId = requestAnimationFrame(() => {
        scrollRafId = null;
        const elAtPoint = document.elementFromPoint(lastClientX, lastClientY);
        if (isInsideHero(elAtPoint, lastClientY) || isTextInput(elAtPoint)) {
          setVisibility(false);
        }
      });
    };

    const onPointerDown = () => {
      if (!isVisible) return;
      gsap.to(ring, { scale: 0.85, duration: 0.1, overwrite: "auto" });
    };

    const onPointerUp = () => {
      if (!isVisible) return;
      const nextScale =
        currentMode === "project"
          ? 1.75
          : currentMode === "interactive"
            ? 1.38
            : 1;
      gsap.to(ring, { scale: nextScale, duration: 0.16, overwrite: "auto" });
    };

    const onLeaveWindow = () => setVisibility(false);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseleave", onLeaveWindow);
    window.addEventListener("blur", onLeaveWindow);

    return () => {
      if (scrollRafId !== null) cancelAnimationFrame(scrollRafId);
      root.removeAttribute(CURSOR_ATTR);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseleave", onLeaveWindow);
      window.removeEventListener("blur", onLeaveWindow);
      gsap.killTweensOf([ring, dot]);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-100">
      <div
        ref={ringRef}
        className="fixed top-0 left-0 size-8 rounded-full border border-primary/70 bg-primary/8 will-change-transform"
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 size-2 rounded-full bg-primary will-change-transform"
      />
    </div>
  );
};

export default CustomCursor;
