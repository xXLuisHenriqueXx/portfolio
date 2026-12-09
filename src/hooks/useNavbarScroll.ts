import { useEffect, useRef, useState } from "react";

interface UseNavbarScrollOptions {
  disabledHide?: boolean;
}

export function useNavbarScroll({ disabledHide = false }: UseNavbarScrollOptions = {}) {
  const [isHidden, setIsHidden] = useState(false);
  const [isPastHero, setIsPastHero] = useState(false);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const lastScrollYRef = useRef(0);
  const disabledHideRef = useRef(disabledHide);
  disabledHideRef.current = disabledHide;

  useEffect(() => {
    if (typeof window === "undefined") return;

    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const scrollY = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      const heroEl = document.getElementById("home");
      const heroHeight = heroEl ? heroEl.offsetHeight : window.innerHeight;
      const pastHero = scrollY > Math.max(80, heroHeight * 0.72);
      setIsPastHero(pastHero);

      const delta = scrollY - lastScrollYRef.current;
      lastScrollYRef.current = scrollY;

      if (disabledHideRef.current || !pastHero || scrollY < 80) {
        setIsHidden(false);
        return;
      }

      if (delta > 8) {
        setIsHidden(true);
      } else if (delta < -6) {
        setIsHidden(false);
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(update);
      }
    };

    lastScrollYRef.current = window.scrollY;
    update();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (disabledHide) {
      setIsHidden(false);
    }
  }, [disabledHide]);

  return { isHidden, isPastHero, progressBarRef };
}
