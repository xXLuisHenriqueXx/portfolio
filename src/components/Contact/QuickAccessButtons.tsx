import { useRef } from "react";
import { useTranslation } from "react-i18next";

import { buttonVariants } from "@src/components/ui/Button";
import { useMagnetic } from "@src/hooks/useMagnetic";
import { cn } from "@src/lib/utils";
import type { ContactButton } from "@src/static/data/Contact.data";
import { trackEvent } from "@src/utils/analytics";

interface Props {
  items: ContactButton[];
}

const QuickAccessLink = ({ item }: { item: ContactButton }) => {
  const { t } = useTranslation();
  const linkRef = useRef<HTMLAnchorElement | null>(null);
  useMagnetic(linkRef, { enabled: true });

  const { id, name, href, icon: Icon } = item;

  const handleClick = () => {
    if (id === "whatsapp") {
      trackEvent("whatsapp_click", { location: "contact" });
    } else {
      trackEvent("social_click", { network: id, location: "contact" });
    }
  };

  return (
    <a
      ref={linkRef}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      aria-label={`${t("contact-a11y.goTo")} ${name}`}
      className={cn(
        buttonVariants({ variant: "outline" }),
        "group/social w-full",
      )}
    >
      <Icon
        aria-hidden
        className="transition-transform duration-200 ease-out group-hover/social:-translate-y-0.5 group-hover/social:scale-110 motion-reduce:transition-none"
      />
      {name}
    </a>
  );
};

const QuickAccessButtons = ({ items }: Props) => {
  const { t } = useTranslation();

  const gridColumnsClass =
    items.length <= 1
      ? "grid-cols-1"
      : items.length === 2
        ? "grid-cols-1 sm:grid-cols-2"
        : "grid-cols-1 sm:grid-cols-3";

  return (
    <nav
      aria-label={t("contact-a11y.socialLinks")}
      className={cn("grid gap-2 w-full", gridColumnsClass)}
    >
      {items.map((item) => (
        <QuickAccessLink key={item.id} item={item} />
      ))}
    </nav>
  );
};

export default QuickAccessButtons;
