import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence } from "motion/react";

import { Card } from "@src/components/ui/Card";
import { buttonVariants } from "@src/components/ui/Button";
import SlideIn from "@src/components/ui/animations/SlideIn";

import { cn } from "@src/lib/utils";
import useDismiss from "@src/hooks/useDismiss";
import type { NavbarLink } from "@src/static/data/Navbar.data";

interface Props {
  open: boolean;
  onClose: () => void;
  active: string;
  items: NavbarLink[];
}

const MobileMenu = ({ open, onClose, active, items }: Props) => {
  const { t } = useTranslation();

  const ref = useRef<HTMLDivElement | null>(null);
  useDismiss({ ref, enabled: open, onDismiss: onClose });

  return (
    <AnimatePresence mode="wait">
      {open && (
        <SlideIn
          id="mobile-menu"
          className="absolute top-20 right-6 z-50"
          direction="right"
          aria-label={t("navbar-a11y.mobileNavigation")}
        >
          <Card
            ref={ref}
            className="min-w-56 p-4 border border-border shadow-lg"
          >
            <nav
              className="flex flex-col gap-y-1.5"
              aria-label={t("navbar-a11y.mobileNavigation")}
            >
              {items.map(({ id, text, icon: Icon, action }) => {
                const isActive = active === id;
                return (
                  <a
                    key={id}
                    href={`#${id}`}
                    className={cn(
                      buttonVariants({ variant: "ghost" }),
                      "relative w-full justify-start px-5",
                      {
                        "bg-primary/15 text-primary font-semibold": isActive,
                      },
                    )}
                    onClick={(event) => {
                      event.preventDefault();
                      action();
                      onClose();
                    }}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <Icon size={16} aria-hidden />
                    {t(text)}

                    {isActive && (
                      <span className="absolute top-1/2 right-4 -translate-y-1/2 size-2 bg-primary rounded-full" />
                    )}
                  </a>
                );
              })}
            </nav>
          </Card>
        </SlideIn>
      )}
    </AnimatePresence>
  );
};

export default MobileMenu;
