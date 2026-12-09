import { useTranslation } from "react-i18next";
import { Menu, Moon, Sun, X } from "lucide-react";

import { Button } from "@src/components/ui/Button";
import { cn } from "@src/lib/utils";

import FlagBr from "@src/assets/icons/flag-br.webp";
import FlagUs from "@src/assets/icons/flag-us.webp";

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggleLanguage: () => void;
  toggleTheme: (event: React.MouseEvent<HTMLButtonElement>) => void;
  isDark: boolean;
  isPortuguese: boolean;
}

const UserActions = ({
  open,
  setOpen,
  toggleLanguage,
  toggleTheme,
  isDark,
  isPortuguese,
}: Props) => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-row items-center gap-x-2">
      <Button
        variant="outline"
        onClick={toggleLanguage}
        className="min-w-20 overflow-hidden"
        aria-label={
          isPortuguese
            ? `PT - ${t("navbar-a11y.toggleLanguageEn")}`
            : `EN - ${t("navbar-a11y.toggleLanguagePt")}`
        }
      >
        <span
          key={isPortuguese ? "pt" : "en"}
          className="inline-flex items-center gap-2 animate-in fade-in-0 zoom-in-95 duration-200 motion-reduce:animate-none"
        >
          <img
            className="size-4 rounded-xs object-cover"
            src={isPortuguese ? FlagBr : FlagUs}
            alt={
              isPortuguese
                ? t("navbar-a11y.flags.pt")
                : t("navbar-a11y.flags.us")
            }
            width={16}
            height={16}
            decoding="async"
          />
          {isPortuguese ? "PT" : "EN"}
        </span>
      </Button>

      <Button
        variant="outline"
        size="icon"
        onClick={toggleTheme}
        aria-label={t("navbar-a11y.toggleTheme")}
        aria-pressed={isDark}
        className="relative overflow-hidden"
      >
        <Sun
          aria-hidden
          className={cn(
            "absolute transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none",
            isDark
              ? "rotate-0 scale-100 opacity-100"
              : "-rotate-90 scale-50 opacity-0",
          )}
        />
        <Moon
          aria-hidden
          className={cn(
            "absolute transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none",
            isDark
              ? "rotate-90 scale-50 opacity-0"
              : "rotate-0 scale-100 opacity-100",
          )}
        />
      </Button>

      <Button
        className="lg:hidden relative overflow-hidden"
        size="icon"
        onClick={() => setOpen(!open)}
        aria-label={
          open ? t("navbar-a11y.closeMenu") : t("navbar-a11y.openMenu")
        }
        aria-expanded={open}
        aria-controls="mobile-menu"
      >
        <Menu
          aria-hidden
          className={cn(
            "absolute transition-[transform,opacity] duration-200 motion-reduce:transition-none",
            open ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100",
          )}
        />
        <X
          aria-hidden
          className={cn(
            "absolute transition-[transform,opacity] duration-200 motion-reduce:transition-none",
            open ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0",
          )}
        />
      </Button>
    </div>
  );
};

export default UserActions;
