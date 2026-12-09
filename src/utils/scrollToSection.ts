import { MEDIA_QUERIES } from "@src/constants/motion";

type LenisScrollTarget = HTMLElement | number | string;

interface LenisLike {
  scrollTo: (
    target: LenisScrollTarget,
    options?: { immediate?: boolean; offset?: number },
  ) => void;
}

let activeLenisInstance: LenisLike | null = null;

export function registerLenisInstance(instance: LenisLike | null) {
  activeLenisInstance = instance;
}

export function scrollToPosition(top: number) {
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia(MEDIA_QUERIES.reducedMotion).matches;

  if (activeLenisInstance && !prefersReduced) {
    activeLenisInstance.scrollTo(top, { immediate: false });
    return;
  }

  window.scrollTo({
    top,
    behavior: prefersReduced ? "auto" : "smooth",
  });
}

export function scrollToSection(id: string) {
  const target = document.getElementById(id);
  if (!target) return;

  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia(MEDIA_QUERIES.reducedMotion).matches;

  if (activeLenisInstance && !prefersReduced && id !== "home") {
    activeLenisInstance.scrollTo(target, { immediate: false });
    return;
  }

  target.scrollIntoView({
    behavior: prefersReduced ? "auto" : "smooth",
  });
}
