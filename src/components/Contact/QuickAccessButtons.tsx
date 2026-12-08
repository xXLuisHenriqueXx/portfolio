import { useTranslation } from "react-i18next";

import { Button } from "@src/components/ui/Button";

import type { ContactButton } from "@src/static/data/Contact.data";

interface Props {
  items: ContactButton[];
}

const QuickAccessButtons = ({ items }: Props) => {
  const { t } = useTranslation();

  return (
    <nav className="flex flex-row gap-x-2 w-full">
      {items.map(({ name, href, icon: Icon }) => (
        <a
          key={name}
          className="group/social flex flex-1"
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${t("contact-a11y.goTo")} ${name}`}
        >
          <Button className="w-full" variant="outline" tabIndex={-1} magnetic>
            <Icon
              aria-hidden
              className="transition-transform duration-200 ease-out group-hover/social:-translate-y-0.5 group-hover/social:scale-110 motion-reduce:transition-none"
            />
            {name}
          </Button>
        </a>
      ))}
    </nav>
  );
};

export default QuickAccessButtons;
