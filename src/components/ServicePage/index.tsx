import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Copy,
  Database,
  Globe,
  Layers,
  Mail,
  Moon,
  Search,
  Server,
  ShieldCheck,
  Smartphone,
  Sun,
  Zap,
} from "lucide-react";
import { Github, Linkedin, Whatsapp } from "@thesvg/react";

import FormEmail from "@src/components/Contact/FormEmail";
import { Button, buttonVariants } from "@src/components/ui/Button";
import LottieCheck from "@src/components/ui/LottieCheck";
import { MEDIA_QUERIES } from "@src/constants/motion";
import { cn } from "@src/lib/utils";
import {
  buildWhatsAppUrl,
  CONTACT_DATA,
} from "@src/static/data/Contact.data";
import { trackEvent } from "@src/utils/analytics";

import Icon from "@src/assets/icons/icon.svg";
import servicePagesData from "@src/content/servicePages.json";

export type ServicePageKey = keyof typeof servicePagesData;
type DeliverableIconKey =
  | "globe"
  | "zap"
  | "search"
  | "smartphone"
  | "layers"
  | "server"
  | "database"
  | "shield";

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => {
    ready: Promise<void>;
  };
};

const DELIVERABLE_ICONS: Record<
  DeliverableIconKey,
  typeof Globe
> = {
  globe: Globe,
  zap: Zap,
  search: Search,
  smartphone: Smartphone,
  layers: Layers,
  server: Server,
  database: Database,
  shield: ShieldCheck,
};

interface Props {
  pageKey: ServicePageKey;
}

const ServicePage = ({ pageKey }: Props) => {
  const page = servicePagesData[pageKey];
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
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

  const whatsappHref = buildWhatsAppUrl(page.whatsappPrefill);
  const currentYear = new Date().getFullYear();

  const toggleTheme = (event: React.MouseEvent<HTMLButtonElement>) => {
    const nextDark = !isDark;
    const applyTheme = () => {
      document.body.classList.toggle("dark", nextDark);
      localStorage.setItem("theme", nextDark ? "dark" : "light");
      setIsDark(nextDark);
    };

    const prefersReduced = window.matchMedia(
      MEDIA_QUERIES.reducedMotion,
    ).matches;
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

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_DATA.email);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = CONTACT_DATA.email;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    trackEvent("email_copy", { location: page.slug });
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <div className="relative flex flex-col min-w-full min-h-screen overflow-x-clip bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-3.5">
          <div className="flex items-center gap-3">
            <a
              href="/"
              aria-label="Voltar para a página inicial de Luis Henrique Cardoso"
              className="inline-flex items-center gap-2.5 rounded-xl px-1.5 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <img
                src={Icon}
                alt="Logo de Luis Henrique Cardoso"
                width={30}
                height={35}
                decoding="async"
              />
              <span className="hidden sm:inline text-sm font-semibold tracking-tight text-foreground">
                Luis Henrique Cardoso
              </span>
            </a>

            <a
              href="/"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-foreground/70 hover:text-primary transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-md"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              <span>Portfólio</span>
            </a>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={page.siblingHref}
              className="hidden md:inline-flex items-center text-xs font-medium text-foreground/75 hover:text-primary transition-colors duration-200 px-2.5 py-1.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {page.siblingLabel}
            </a>

            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={toggleTheme}
              aria-label="Alternar tema"
              aria-pressed={isDark}
              className="relative overflow-hidden"
            >
              <Sun
                aria-hidden="true"
                className={cn(
                  "absolute transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none",
                  isDark
                    ? "rotate-0 scale-100 opacity-100"
                    : "-rotate-90 scale-50 opacity-0",
                )}
              />
              <Moon
                aria-hidden="true"
                className={cn(
                  "absolute transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none",
                  isDark
                    ? "rotate-90 scale-50 opacity-0"
                    : "rotate-0 scale-100 opacity-100",
                )}
              />
            </Button>

            <a
              href="#orcamento"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-9 px-3.5 text-xs sm:text-sm",
              )}
            >
              <span>Orçamento</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full">
        {/* Hero & Breadcrumb */}
        <section className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-6 pt-12 pb-16 sm:pt-16 sm:pb-20">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-foreground/65"
          >
            <a
              href="/"
              className="hover:text-primary transition-colors duration-200 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Início
            </a>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <span aria-current="page" className="text-foreground/90 font-medium">
              {page.breadcrumbName}
            </span>
          </nav>

          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-medium text-foreground">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
            <span>{page.kicker}</span>
          </div>

          <h1 className="max-w-4xl text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.06] text-balance text-foreground">
            {page.h1}
          </h1>

          <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-foreground/80">
            {page.lead}
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
            {whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent("whatsapp_click", {
                    location: `${page.slug}_hero`,
                    language: "pt-BR",
                  })
                }
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "h-12 px-6 text-sm sm:text-base font-semibold",
                )}
              >
                <Whatsapp variant="mono" aria-hidden="true" className="size-5!" />
                <span>{page.primaryCta}</span>
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            ) : (
              <a
                href="#orcamento"
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "h-12 px-6 text-sm sm:text-base font-semibold",
                )}
              >
                <span>{page.secondaryCta}</span>
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            )}

            <a
              href="#orcamento"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-12 px-6 text-sm sm:text-base",
              )}
            >
              <span>{page.secondaryCta}</span>
            </a>
          </div>
        </section>

        {/* Deliverables */}
        <section className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-14 border-t border-border/60">
          <div className="flex flex-col gap-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
              {page.deliverablesTitle}
            </h2>
            <p className="text-sm sm:text-base text-foreground/75">
              {page.deliverablesDescription}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {page.deliverables.map((item) => {
              const Icon =
                DELIVERABLE_ICONS[item.icon as DeliverableIconKey] ?? Globe;
              return (
                <article
                  key={item.title}
                  className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-6 transition-colors duration-200 hover:border-primary/40 motion-reduce:transition-none"
                >
                  <div className="flex size-10 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-semibold tracking-tight text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-foreground/75">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Process */}
        <section className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-14 border-t border-border/60">
          <div className="flex flex-col gap-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
              {page.processTitle}
            </h2>
            <p className="text-sm sm:text-base text-foreground/75">
              {page.processDescription}
            </p>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {page.processSteps.map((step) => (
              <li
                key={step.step}
                className="flex flex-col gap-2.5 rounded-3xl border border-border bg-card p-5"
              >
                <span className="text-xs font-bold tracking-wider text-primary tabular-nums">
                  {step.step}
                </span>
                <h3 className="text-base font-semibold tracking-tight text-foreground">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-foreground/75">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Stack & Real Projects */}
        <section className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-14 border-t border-border/60">
          <div className="flex flex-col gap-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
              {page.stackTitle}
            </h2>
            <p className="text-sm sm:text-base text-foreground/75">
              {page.stackDescription}
            </p>
          </div>

          <ul className="flex flex-wrap gap-2">
            {page.stack.map((tech) => (
              <li
                key={tech}
                className="rounded-full border border-border bg-card px-3.5 py-1.5 text-xs sm:text-sm font-medium text-foreground/85"
              >
                {tech}
              </li>
            ))}
          </ul>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {page.featuredProjects.map((project) => (
              <article
                key={project.title}
                className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-card p-6"
              >
                <div className="flex flex-col gap-2">
                  <h3 className="text-lg font-semibold tracking-tight text-foreground">
                    {project.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-foreground/75">
                    {project.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={project.code}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent("project_code_click", {
                        project: project.title,
                        location: page.slug,
                      })
                    }
                    className={cn(
                      buttonVariants({ variant: "outline" }),
                      "h-9 px-3.5 text-xs",
                    )}
                  >
                    <Github variant="mono" aria-hidden="true" />
                    <span>Código-fonte</span>
                  </a>

                  {project.demo && (
                    <a
                      href={project.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent("project_demo_click", {
                          project: project.title,
                          location: page.slug,
                        })
                      }
                      className={cn(
                        buttonVariants({ variant: "default" }),
                        "h-9 px-3.5 text-xs",
                      )}
                    >
                      <Globe className="size-3.5" aria-hidden="true" />
                      <span>Abrir demonstração</span>
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>

          <div>
            <a
              href="/#projects"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
            >
              <span>Ver todos os projetos no portfólio completo</span>
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* Service FAQ */}
        <section
          id="faq"
          className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-14 border-t border-border/60"
          aria-label="Perguntas frequentes"
        >
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
              {page.faqTitle}
            </h2>
            <p className="text-sm sm:text-base text-foreground/75">
              {page.faqDescription}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {page.faq.map((item, index) => {
              const isOpen = openFaqIndex === index;
              const buttonId = `service-faq-q-${index}`;
              const panelId = `service-faq-a-${index}`;

              return (
                <div
                  key={buttonId}
                  className={cn(
                    "rounded-2xl sm:rounded-3xl border bg-card transition-colors duration-200 motion-reduce:transition-none",
                    isOpen
                      ? "border-primary/40"
                      : "border-border hover:border-primary/30",
                  )}
                >
                  <h3 className="m-0">
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() =>
                        setOpenFaqIndex((prev) =>
                          prev === index ? null : index,
                        )
                      }
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 text-left text-sm sm:text-base font-semibold text-foreground rounded-2xl sm:rounded-3xl cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      <span className="leading-snug">{item.question}</span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background/60 transition-colors duration-200 motion-reduce:transition-none",
                          isOpen && "border-primary/40 text-primary",
                        )}
                      >
                        <ChevronDown
                          className={cn(
                            "size-4 transition-transform duration-300 ease-out motion-reduce:transition-none",
                            isOpen && "rotate-180",
                          )}
                          aria-hidden="true"
                        />
                      </span>
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    aria-hidden={!isOpen}
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0",
                    )}
                  >
                    <div className="overflow-hidden">
                      <p className="px-5 pb-5 sm:px-6 sm:pb-6 pt-0 text-sm sm:text-base leading-relaxed text-foreground/75">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Conversion / Quote Form */}
        <section
          id="orcamento"
          className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-16 border-t border-border/60"
        >
          <div className="flex flex-col gap-2 text-center items-center">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
              {page.contactTitle}
            </h2>
            <p className="max-w-xl text-sm sm:text-base text-foreground/75">
              {page.contactDescription}
            </p>
          </div>

          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent("whatsapp_click", {
                  location: `${page.slug}_contact`,
                  language: "pt-BR",
                })
              }
              className={cn(
                buttonVariants({ variant: "default" }),
                "w-full h-12 text-sm sm:text-base font-semibold",
              )}
            >
              <Whatsapp variant="mono" aria-hidden="true" className="size-5!" />
              <span>{page.primaryCta}</span>
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          )}

          <div className="rounded-3xl border border-border bg-card p-5 sm:p-7">
            <FormEmail />
          </div>

          <div className="flex flex-row items-center justify-between gap-2 px-4 py-2.5 border border-border rounded-full bg-card/60">
            <div className="flex items-center gap-2 min-w-0">
              <Mail
                className="size-4 shrink-0 text-foreground/70"
                aria-hidden="true"
              />
              <a
                href={`mailto:${CONTACT_DATA.email}`}
                onClick={() =>
                  trackEvent("email_click", { location: page.slug })
                }
                className="text-sm truncate select-all hover:text-primary transition-colors duration-200"
              >
                {CONTACT_DATA.email}
              </a>
            </div>

            <Button
              type="button"
              variant="ghost"
              className="h-8 px-3 text-xs shrink-0"
              onClick={handleCopyEmail}
              aria-label="Copiar e-mail"
            >
              {copiedEmail ? (
                <>
                  <LottieCheck size={16} className="text-primary" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="size-4" aria-hidden="true" />
                  Copiar e-mail
                </>
              )}
            </Button>
          </div>
        </section>
      </main>

      <footer className="w-full border-t border-border/60 bg-background">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium text-foreground/90">
              © {currentYear} Luis Henrique Cardoso — Desenvolvedor Web e Full
              Stack
            </p>
            <p className="text-xs text-foreground/65">
              Santa Maria - RS · Atendimento local e remoto para todo o Brasil e
              exterior
            </p>
          </div>

          <nav
            aria-label="Navegação do rodapé"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-foreground/75"
          >
            <a
              href="/"
              className="hover:text-primary transition-colors duration-200"
            >
              Portfólio
            </a>
            <a
              href="/criacao-de-sites-santa-maria/"
              className="hover:text-primary transition-colors duration-200"
            >
              Criação de Sites em Santa Maria
            </a>
            <a
              href="/desenvolvimento-sistemas-web/"
              className="hover:text-primary transition-colors duration-200"
            >
              Desenvolvimento de Sistemas Web
            </a>
            <a
              href="https://github.com/xXLuisHenriqueXx"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub de Luis Henrique Cardoso"
              className="inline-flex items-center gap-1 hover:text-primary transition-colors duration-200"
            >
              <Github variant="mono" className="size-3.5" aria-hidden="true" />
              <span>GitHub</span>
            </a>
            <a
              href="https://www.linkedin.com/in/luis-henrique-cardoso-a2b833269/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn de Luis Henrique Cardoso"
              className="inline-flex items-center gap-1 hover:text-primary transition-colors duration-200"
            >
              <Linkedin
                className="size-3.5"
                aria-hidden="true"
              />
              <span>LinkedIn</span>
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
};

export default ServicePage;
