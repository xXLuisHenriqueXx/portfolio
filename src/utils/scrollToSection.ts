import { MEDIA_QUERIES } from "@src/constants/motion";

type LenisScrollTarget = HTMLElement | number | string;

interface LenisLike {
  scrollTo: (
    target: LenisScrollTarget,
    options?: { immediate?: boolean; offset?: number },
  ) => void;
}

let activeLenisInstance: LenisLike | null = null;
let mountBelowFoldCallback: (() => void) | null = null;
let pendingAlignTimer: ReturnType<typeof setTimeout> | null = null;

export function registerLenisInstance(instance: LenisLike | null) {
  activeLenisInstance = instance;
}

export function registerBelowFoldMount(callback: (() => void) | null) {
  mountBelowFoldCallback = callback;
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

function performScrollToElement(target: HTMLElement, prefersReduced: boolean) {
  if (activeLenisInstance && !prefersReduced) {
    activeLenisInstance.scrollTo(target, { immediate: false });
    return;
  }

  target.scrollIntoView({
    behavior: prefersReduced ? "auto" : "smooth",
  });
}

export function scrollToSection(id: string) {
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia(MEDIA_QUERIES.reducedMotion).matches;

  if (pendingAlignTimer !== null) {
    clearTimeout(pendingAlignTimer);
    pendingAlignTimer = null;
  }

  const initialTarget = document.getElementById(id);
  const needsBelowFoldMount =
    id !== "home" && (!initialTarget || initialTarget.tagName !== "SECTION");

  if (id !== "home") {
    mountBelowFoldCallback?.();
  }

  if (initialTarget) {
    performScrollToElement(initialTarget, prefersReduced);
  }

  // Re-align once lazy sections finish mounting so anchor navigation never drifts
  if (needsBelowFoldMount) {
    let attempts = 0;
    const realign = () => {
      const mountedTarget = document.getElementById(id);
      if (mountedTarget && mountedTarget.tagName === "SECTION") {
        performScrollToElement(mountedTarget, prefersReduced);
        pendingAlignTimer = null;
        return;
      }
      if (attempts < 8) {
        attempts += 1;
        pendingAlignTimer = setTimeout(realign, 120);
      } else {
        pendingAlignTimer = null;
      }
    };
    pendingAlignTimer = setTimeout(realign, 140);
  }
}
