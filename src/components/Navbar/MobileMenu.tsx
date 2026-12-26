import { useRef } from "react";
import { useTranslation } from "react-i18next";

import { Card } from "@src/components/ui/Card";
import { buttonVariants } from "@src/components/ui/Button";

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
    <div
      id="mobile-menu"
      aria-hidden={!open}
      inert={!open}
      className={cn(
        "lg:hidden absolute top-20 right-6 z-50 transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none",
        open
          ? "opacity-100 translate-x-0 translate-y-0 pointer-events-auto"
          : "opacity-0 translate-x-4 -translate-y-1 pointer-events-none",
      )}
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
                tabIndex={open ? 0 : -1}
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
    </div>
  );
};

export default MobileMenu;
