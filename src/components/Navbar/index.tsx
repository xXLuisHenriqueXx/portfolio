import { lazy, Suspense, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import Logo from "./Logo";
import DesktopLinks from "./DesktopLinks";
import UserActions from "./UserActions";

import { NAVBAR_DATA } from "@src/static/data/Navbar.data";
import { MEDIA_QUERIES } from "@src/constants/motion";
import { useNavbarScroll } from "@src/hooks/useNavbarScroll";
import { cn } from "@src/lib/utils";
import type { TActiveScreen } from "../../hooks/useActiveSection";

const MobileMenu = lazy(() => import("./MobileMenu"));

interface Props {
  activeScreen: TActiveScreen;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => {
    ready: Promise<void>;
  };
};

const Navbar = ({ activeScreen }: Props) => {
  const { i18n } = useTranslation();
  const { logo, links } = NAVBAR_DATA;

  const [showMenu, setShowMenu] = useState<boolean>(false);
  const [hasOpenedMenu, setHasOpenedMenu] = useState<boolean>(false);
  const [hasFocusWithin, setHasFocusWithin] = useState<boolean>(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document === "undefined") return true;
    const saved = localStorage.getItem("theme");
    if (saved === "light") return false;
    if (saved === "dark") return true;
    return document.body.classList.contains("dark");
  });

  useEffect(() => {
    document.body.classList.toggle("dark", isDark);
  }, [isDark]);

  const { isHidden, isPastHero, progressBarRef } = useNavbarScroll({
    disabledHide: showMenu || hasFocusWithin,
  });

  const isPortuguese = i18n.language === "pt-BR";

  const toggleLanguage = () => {
    const newLang = isPortuguese ? "en-US" : "pt-BR";
    i18n.changeLanguage(newLang);
    localStorage.setItem("lang", newLang);
  };

  const toggleTheme = (event: React.MouseEvent<HTMLButtonElement>) => {
    const nextDark = !isDark;
    const applyTheme = () => {
      document.body.classList.toggle("dark", nextDark);
      localStorage.setItem("theme", nextDark ? "dark" : "light");
      setIsDark(nextDark);
    };

    const prefersReduced = window.matchMedia(MEDIA_QUERIES.reducedMotion).matches;
    const doc = document as DocumentWithViewTransition;

    if (prefersReduced || typeof doc.startViewTransition !== "function") {
      applyTheme();
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const root = document.documentElement;
    root.style.setProperty("--theme-x", `${x}px`);
    root.style.setProperty("--theme-y", `${y}px`);
    root.style.setProperty("--theme-radius", `${endRadius}px`);

    doc.startViewTransition(() => {
      applyTheme();
    });
  };

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-[transform,background-color,border-color,backdrop-filter] duration-300 ease-out",
        isHidden ? "-translate-y-full" : "translate-y-0",
        isPastHero
          ? "bg-background/80 backdrop-blur-md border-b border-border"
          : "bg-transparent border-b border-transparent",
      )}
      onFocusCapture={() => setHasFocusWithin(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setHasFocusWithin(false);
        }
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-0.5 overflow-hidden"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left scale-x-0 bg-primary will-change-transform"
        />
      </div>

      <div className="flex flex-row justify-between items-center px-6 py-4">
        <Logo data={logo} />

        <DesktopLinks items={links} active={activeScreen} />
        <UserActions
          open={showMenu}
          setOpen={(next) => {
            if (next) setHasOpenedMenu(true);
            setShowMenu(next);
          }}
          toggleLanguage={toggleLanguage}
          toggleTheme={toggleTheme}
          isDark={isDark}
          isPortuguese={isPortuguese}
        />
      </div>

      {hasOpenedMenu && (
        <Suspense fallback={null}>
          <MobileMenu
            open={showMenu}
            onClose={() => setShowMenu(false)}
            active={activeScreen}
            items={links}
          />
        </Suspense>
      )}
    </header>
  );
};

export default Navbar;
