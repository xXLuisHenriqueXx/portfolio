import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

let refreshTimer: ReturnType<typeof setTimeout> | null = null;

export function refreshScrollTrigger(delay = 120) {
  if (typeof window === "undefined") return;
  if (refreshTimer) clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    ScrollTrigger.refresh();
    refreshTimer = null;
  }, delay);
}

export function notifyScrollTriggerUpdate() {
  ScrollTrigger.update();
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
