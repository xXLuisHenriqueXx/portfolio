import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@src/components/ui/Button";
import { useScrollReveal } from "@src/hooks/useScrollReveal";
import { cn } from "@src/lib/utils";
import type { ProjectButton } from "@src/static/data/Projects.data";

interface Props {
  filter: string;
  setFilter: (filter: string) => void;
  items: ProjectButton[];
}

interface PillState {
  left: number;
  width: number;
  ready: boolean;
}

const Filter = ({ filter, setFilter, items }: Props) => {
  const { t, i18n } = useTranslation();
  const containerRef = useRef<HTMLElement | null>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [pill, setPill] = useState<PillState>({ left: 0, width: 0, ready: false });

  useScrollReveal(containerRef, { selector: "[data-filter-bar]" });

  const measure = useCallback(() => {
    const activeButton = buttonRefs.current[filter];
    if (!activeButton) return;
    setPill({
      left: activeButton.offsetLeft,
      width: activeButton.offsetWidth,
      ready: true,
    });
  }, [filter]);

  useLayoutEffect(() => {
    measure();
  }, [measure, i18n.language]);

  useEffect(() => {
    window.addEventListener("resize", measure, { passive: true });
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  return (
    <nav
      ref={containerRef}
      aria-label={t("projects-a11y.filterBy")}
      className="flex justify-center"
    >
      <div
        data-filter-bar
        className="relative inline-flex flex-row items-center gap-x-1 p-1.5 bg-card border border-border rounded-full"
      >
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute top-1.5 bottom-1.5 left-0 w-25 origin-left rounded-full bg-primary transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none",
            pill.ready ? "opacity-100" : "opacity-0",
          )}
          style={{
            transform: `translate3d(${pill.left}px, 0, 0) scaleX(${(pill.width / 100).toFixed(4)})`,
          }}
        />

        {items.map(({ label, value }) => {
          const isActive = filter === value;
          return (
            <Button
              key={label}
              ref={(el: HTMLButtonElement | null) => {
                buttonRefs.current[value] = el;
              }}
              className={cn(
                "relative z-10 h-10 px-6 transition-colors duration-200 hover:bg-transparent",
                isActive
                  ? "text-primary-foreground font-semibold hover:text-primary-foreground"
                  : "text-foreground/80 hover:text-foreground",
              )}
              variant="ghost"
              onClick={() => setFilter(value)}
              aria-pressed={isActive}
              aria-label={`${t("projects-a11y.filterBy")} ${t(label)}`}
            >
              {t(label)}
            </Button>
          );
        })}
      </div>
    </nav>
  );
};

export default Filter;
