import { useTranslation } from "react-i18next";
import { NAVBAR_DATA } from "@src/static/data/Navbar.data";

const Footer = () => {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full border-t border-border/60 bg-background">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 text-center sm:flex-row sm:text-left">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-foreground/90">
            © {currentYear} Luis Henrique Cardoso — {t("footer.role")}
          </p>
          <p className="text-xs text-foreground/65">{t("footer.availability")}</p>
        </div>

        <div className="flex flex-col items-center gap-3 sm:items-end">
          <nav
            aria-label={t("footer.navigation")}
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-foreground/75"
          >
            {NAVBAR_DATA.links.map(({ id, text, action }) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={(event) => {
                  event.preventDefault();
                  action();
                }}
                className="transition-colors duration-200 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary rounded-sm"
              >
                {t(text)}
              </a>
            ))}
          </nav>

          <nav
            aria-label={t("footer.servicesLabel")}
            className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-foreground/65"
          >
            <a
              href="/criacao-de-sites-santa-maria/"
              className="transition-colors duration-200 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary rounded-sm"
            >
              {t("footer.services.websites")}
            </a>
            <span aria-hidden="true" className="text-foreground/30">
              ·
            </span>
            <a
              href="/desenvolvimento-sistemas-web/"
              className="transition-colors duration-200 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary rounded-sm"
            >
              {t("footer.services.systems")}
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
