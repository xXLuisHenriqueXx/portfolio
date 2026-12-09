import { useTranslation } from "react-i18next";

import { buttonVariants } from "@src/components/ui/Button";

import type { NavbarLogo } from "@src/static/data/Navbar.data";

interface Props {
  data: NavbarLogo;
}

const Logo = ({ data }: Props) => {
  const { t } = useTranslation();

  return (
    <a
      href="#home"
      onClick={(event) => {
        event.preventDefault();
        data.action();
      }}
      className={buttonVariants({ variant: "ghost" })}
      aria-label={t("navbar-a11y.goHome")}
    >
      <img
        src={data.src}
        alt={t("navbar-a11y.logoAlt")}
        width={34}
        height={40}
        decoding="async"
      />
    </a>
  );
};

export default Logo;
