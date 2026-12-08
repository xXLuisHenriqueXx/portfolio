import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@src/components/ui/Button";

import type { NavbarLink } from "@src/static/data/Navbar.data";
import { cn } from "@src/lib/utils";
import type { TActiveScreen } from "../../hooks/useActiveSection";

interface Props {
  items: NavbarLink[];
  active: TActiveScreen;
}

interface IndicatorState {
  left: number;
  width: number;
  ready: boolean;
}

const DesktopLinks = ({ items, active }: Props) => {
  const { t, i18n } = useTranslation();
  const navRef = useRef<HTMLElement | null>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<IndicatorState>({
    left: 0,
    width: 0,
    ready: false,
  });

  const measureActive = useCallback(() => {
    const activeBtn = buttonRefs.current[active];
    if (!activeBtn) return;

    setIndicator({
      left: activeBtn.offsetLeft,
      width: activeBtn.offsetWidth,
      ready: true,
    });
  }, [active]);

  useLayoutEffect(() => {
    measureActive();
  }, [measureActive, i18n.language]);

  useEffect(() => {
    window.addEventListener("resize", measureActive, { passive: true });
    return () => window.removeEventListener("resize", measureActive);
  }, [measureActive]);

  return (
    <nav
      ref={navRef}
      aria-label={t("navbar-a11y.main")}
      className="relative hidden lg:flex flex-row items-center gap-x-1 p-1.5 bg-card/90 border border-border/60 rounded-full"
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-1.5 bottom-1.5 left-0 w-25 origin-left rounded-full bg-primary/15 transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none",
          indicator.ready ? "opacity-100" : "opacity-0",
        )}
        style={{
          transform: `translate3d(${indicator.left}px, 0, 0) scaleX(${(indicator.width / 100).toFixed(4)})`,
        }}
      />

      {items.map(({ id, text, action }) => {
        const isActive = active === id;

        return (
          <Button
            key={id}
            ref={(el: HTMLButtonElement | null) => {
              buttonRefs.current[id] = el;
            }}
            className={cn(
              "relative z-10 h-10 px-5 transition-colors duration-200 hover:bg-transparent",
              isActive
                ? "text-primary font-semibold"
                : "text-foreground/80 hover:text-foreground",
            )}
            variant="ghost"
            onClick={action}
            aria-current={isActive ? "page" : undefined}
          >
            {t(text)}
          </Button>
        );
      })}
    </nav>
  );
};

export default DesktopLinks;
