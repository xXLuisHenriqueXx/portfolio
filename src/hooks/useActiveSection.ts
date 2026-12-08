import { useEffect, useState } from "react";

export const SECTION_IDS = [
  "home",
  "about",
  "skills",
  "projects",
  "contact",
] as const;
export type TActiveScreen = (typeof SECTION_IDS)[number];

export const useActiveSection = <T extends string>(
  sectionIds: readonly T[],
) => {
  const [activeSection, setActiveSection] = useState<T>(sectionIds[0]);

  useEffect(() => {
    const observed = new Set<HTMLElement>();

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              Math.abs(a.boundingClientRect.top) -
              Math.abs(b.boundingClientRect.top),
          );

        const active = visibleSections[0];
        if (active) {
          setActiveSection(active.target.id as T);
        }
      },
      {
        rootMargin: "-42% 0px -42% 0px",
        threshold: 0,
      },
    );

    const syncSections = () => {
      let foundCount = 0;
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          foundCount++;
          if (!observed.has(el)) {
            observed.add(el);
            observer.observe(el);
          }
        }
      }
      return foundCount === sectionIds.length;
    };

    const allFound = syncSections();
    let mutationObserver: MutationObserver | null = null;

    if (!allFound) {
      mutationObserver = new MutationObserver(() => {
        if (syncSections()) {
          mutationObserver?.disconnect();
          mutationObserver = null;
        }
      });
      mutationObserver.observe(document.body, {
        childList: true,
        subtree: true,
      });
    }

    return () => {
      observer.disconnect();
      mutationObserver?.disconnect();
    };
  }, [sectionIds]);

  return activeSection;
};
