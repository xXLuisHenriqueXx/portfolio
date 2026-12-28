import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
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
import FaqAccordion from "@src/components/ui/FaqAccordion";
import LottieCheck from "@src/components/ui/LottieCheck";
import {
  MEDIA_QUERIES,
  MOTION_DISTANCE,
  MOTION_DURATION,
  MOTION_EASE,
  SCROLL_TRIGGER_DEFAULTS,
} from "@src/constants/motion";
import { gsap, refreshScrollTrigger, useGSAP } from "@src/lib/gsap";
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

const DELIVERABLE_ICONS: Record<DeliverableIconKey, typeof Globe> = {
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
  const isSystemsPage = pageKey === "desenvolvimento-sistemas-web";
  const pageRef = useRef<HTMLDivElement | null>(null);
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

  // Below-the-fold scroll choreography only; Hero stays immediately visible on frame 1.
  useGSAP(
    () => {
      const container = pageRef.current;
      if (!container) return;

      const sections = Array.from(
        container.querySelectorAll<HTMLElement>("[data-service-section]"),
      );
      if (!sections.length) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: MEDIA_QUERIES.desktop,
          isMobile: MEDIA_QUERIES.mobile,
          reducedMotion: MEDIA_QUERIES.reducedMotion,
        },
        (context) => {
          const { isDesktop, reducedMotion } = context.conditions ?? {};
          if (reducedMotion) return;

          const offsetY = isDesktop
            ? MOTION_DISTANCE.revealY * 0.8
            : MOTION_DISTANCE.revealYMobile;

          sections.forEach((section) => {
            gsap.fromTo(
              section,
              { opacity: 0, y: offsetY },
              {
                opacity: 1,
                y: 0,
                duration: MOTION_DURATION.normal,
                ease: MOTION_EASE.enter,
                clearProps: "transform,opacity",
                scrollTrigger: {
                  trigger: section,
                  start: SCROLL_TRIGGER_DEFAULTS.start,
                  once: true,
                },
              },
            );
          });
        },
      );

      refreshScrollTrigger();

      return () => mm.revert();
    },
    { scope: pageRef },
  );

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
    <div
      ref={pageRef}
      className="relative flex flex-col min-w-full min-h-screen overflow-x-clip bg-background text-foreground"
    >
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 sm:gap-4 px-4 sm:px-6 min-h-16 py-2.5">
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
            <a
              href="/"
              aria-label="Voltar para a página inicial de Luis Henrique Cardoso"
              className="inline-flex min-h-11 items-center gap-2.5 rounded-xl px-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shrink-0"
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

            <span
              aria-hidden="true"
              className="hidden sm:inline-block h-4 w-px bg-border"
            />

            <a
              href="/"
              className="inline-flex min-h-11 items-center gap-1.5 px-2 text-xs sm:text-sm text-foreground/75 hover:text-foreground dark:hover:text-primary transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-lg shrink-0"
            >
              <ArrowLeft
                className="size-3.5 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>Portfólio</span>
            </a>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={page.siblingHref}
              className="hidden md:inline-flex min-h-11 items-center text-xs font-medium text-foreground/75 hover:text-foreground dark:hover:text-primary transition-colors duration-200 px-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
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
              className="relative size-11 overflow-hidden"
            >
              <Sun
                aria-hidden="true"
                className={cn(
                  "absolute transition-[transform,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                  isDark
                    ? "rotate-0 scale-100 opacity-100"
                    : "-rotate-90 scale-50 opacity-0",
                )}
              />
              <Moon
                aria-hidden="true"
                className={cn(
                  "absolute transition-[transform,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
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
                "h-11 px-4 text-xs sm:text-sm font-medium",
              )}
            >
              <span>Orçamento</span>
              <ArrowUpRight
                className="size-3.5 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5 motion-reduce:transition-none"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full">
        {/* Hero & Breadcrumb — immediately visible on frame 1 (zero opacity:0 risk) */}
        <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 sm:px-6 pt-10 pb-16 sm:pt-16 sm:pb-20">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-foreground/65"
          >
            <a
              href="/"
              className="inline-flex min-h-8 items-center hover:text-foreground dark:hover:text-primary transition-colors duration-200 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Início
            </a>
            <ChevronRight
              className="size-3.5 text-foreground/45"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span aria-current="page" className="text-foreground/90 font-medium">
              {page.breadcrumbName}
            </span>
          </nav>

          <div
            className={cn(
              "flex flex-col gap-5 sm:gap-6",
              isSystemsPage ? "max-w-4xl" : "max-w-3xl",
            )}
          >
            <p className="border-l-2 border-primary pl-3 text-xs sm:text-sm font-medium text-foreground/75">
              {page.kicker}
            </p>

            <h1 className="text-[clamp(2rem,4.5vw,3.375rem)] font-semibold tracking-[-0.025em] leading-[1.08] text-balance text-foreground">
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
                    "h-12 px-6 text-sm sm:text-base font-medium",
                  )}
                >
                  <Whatsapp
                    variant="mono"
                    aria-hidden="true"
                    className="size-5!"
                  />
                  <span>{page.primaryCta}</span>
                  <ArrowUpRight
                    className="size-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5 motion-reduce:transition-none"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </a>
              ) : (
                <a
                  href="#orcamento"
                  className={cn(
                    buttonVariants({ variant: "default" }),
                    "h-12 px-6 text-sm sm:text-base font-medium",
                  )}
                >
                  <span>{page.secondaryCta}</span>
                  <ArrowUpRight
                    className="size-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5 motion-reduce:transition-none"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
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
          </div>
        </section>

        {/* Deliverables — distinct layout per route */}
        <section
          data-service-section
          className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-16 sm:py-20 border-t border-border/70"
        >
          {isSystemsPage ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
              <div className="lg:col-span-4 lg:sticky lg:top-24 lg:self-start flex flex-col gap-3">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                  {page.deliverablesTitle}
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-foreground/75">
                  {page.deliverablesDescription}
                </p>
              </div>

              <div className="lg:col-span-8 border-y border-border divide-y divide-border">
                {page.deliverables.map((item, idx) => {
                  const IconComponent =
                    DELIVERABLE_ICONS[item.icon as DeliverableIconKey] ?? Globe;
                  const num = String(idx + 1).padStart(2, "0");
                  return (
                    <article
                      key={item.title}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 py-6 sm:py-7"
                    >
                      <div className="sm:col-span-2 flex items-center gap-2.5 text-foreground/60">
                        <span
                          aria-hidden="true"
                          className="text-xs font-medium tabular-nums text-foreground dark:text-primary"
                        >
                          {num}
                        </span>
                        <IconComponent
                          className="size-4.5 text-foreground/65"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </div>
                      <div className="sm:col-span-10 flex flex-col gap-2">
                        <h3 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
                          {item.title}
                        </h3>
                        <p className="text-sm sm:text-[15px] leading-relaxed text-foreground/75">
                          {item.description}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-10">
              <div className="flex flex-col gap-2.5 max-w-2xl">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                  {page.deliverablesTitle}
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-foreground/75">
                  {page.deliverablesDescription}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 border-y border-border">
                {page.deliverables.map((item, idx) => {
                  const IconComponent =
                    DELIVERABLE_ICONS[item.icon as DeliverableIconKey] ?? Globe;
                  const isSecondCol = idx % 2 === 1;
                  const isSecondRow = idx >= 2;
                  return (
                    <article
                      key={item.title}
                      className={cn(
                        "flex flex-col gap-3 py-6 sm:py-8",
                        idx > 0 && "border-t border-border",
                        !isSecondRow && "md:border-t-0",
                        isSecondCol
                          ? "md:border-l md:border-border md:pl-8"
                          : "md:pr-8",
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <IconComponent
                          className="size-4.5 shrink-0 text-foreground/70 dark:text-primary"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <h3 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
                          {item.title}
                        </h3>
                      </div>
                      <p className="text-sm sm:text-[15px] leading-relaxed text-foreground/75">
                        {item.description}
                      </p>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Process — horizontal rail for Websites vs structured engineering matrix for Systems */}
        <section
          data-service-section
          className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-16 sm:py-20 border-t border-border/70"
        >
          <div className="flex flex-col gap-10">
            <div className="flex flex-col gap-2.5 max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                {page.processTitle}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-foreground/75">
                {page.processDescription}
              </p>
            </div>

            {isSystemsPage ? (
              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {page.processSteps.map((step) => (
                  <li
                    key={step.step}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
                        {step.title}
                      </h3>
                      <span className="shrink-0 text-xs font-medium tabular-nums text-foreground/60 dark:text-primary">
                        {step.step}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-foreground/75">
                      {step.description}
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
              <ol className="relative grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-6 border-l border-border pl-6 md:border-l-0 md:pl-0 md:border-t md:pt-8">
                {page.processSteps.map((step) => (
                  <li key={step.step} className="relative flex flex-col gap-2.5">
                    <span
                      aria-hidden="true"
                      className="hidden md:block absolute -top-[37px] left-0 size-2 rounded-full bg-primary"
                    />
                    <span
                      aria-hidden="true"
                      className="md:hidden absolute -left-[29px] top-1.5 size-2 rounded-full bg-primary"
                    />
                    <span className="text-xs font-medium tabular-nums text-foreground/60 dark:text-primary">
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
            )}
          </div>
        </section>

        {/* Stack & Real Projects — asymmetric split on Websites vs Tech Spec Bar + 3-col shelf on Systems */}
        <section
          data-service-section
          className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-16 sm:py-20 border-t border-border/70"
        >
          {isSystemsPage ? (
            <div className="flex flex-col gap-10">
              <div className="flex flex-col gap-2.5 max-w-2xl">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                  {page.stackTitle}
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-foreground/75">
                  {page.stackDescription}
                </p>
              </div>

              <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 border-y border-border divide-y divide-border">
                {page.stack.map((tech) => (
                  <li
                    key={tech}
                    className="px-3 py-3 text-xs sm:text-sm font-medium text-foreground/85"
                  >
                    {tech}
                  </li>
                ))}
              </ul>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {page.featuredProjects.map((project) => (
                  <article
                    key={project.title}
                    className="flex flex-col justify-between gap-5 rounded-2xl border border-border bg-card p-6 transition-colors duration-200 hover:border-primary/40 motion-reduce:transition-none"
                  >
                    <div className="flex flex-col gap-2">
                      <h3 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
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
                          "h-11 px-4 text-xs sm:text-sm",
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
                            "h-11 px-4 text-xs sm:text-sm",
                          )}
                        >
                          <Globe className="size-4" aria-hidden="true" />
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
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-foreground underline underline-offset-4 decoration-primary/70 hover:decoration-primary dark:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
                >
                  <span>Ver todos os projetos no portfólio completo</span>
                  <ArrowUpRight
                    className="size-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
              <div className="lg:col-span-4 flex flex-col gap-6">
                <div className="flex flex-col gap-2.5">
                  <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                    {page.stackTitle}
                  </h2>
                  <p className="text-sm sm:text-base leading-relaxed text-foreground/75">
                    {page.stackDescription}
                  </p>
                </div>

                <ul className="grid grid-cols-2 gap-x-4 border-t border-border pt-4">
                  {page.stack.map((tech) => (
                    <li
                      key={tech}
                      className="py-2 text-xs sm:text-sm font-medium text-foreground/80 border-b border-border/60"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>

                <div>
                  <a
                    href="/#projects"
                    className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-foreground underline underline-offset-4 decoration-primary/70 hover:decoration-primary dark:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
                  >
                    <span>Ver todos os projetos no portfólio completo</span>
                    <ArrowUpRight
                      className="size-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-8 flex flex-col gap-4">
                {page.featuredProjects.map((project) => (
                  <article
                    key={project.title}
                    className="flex flex-col justify-between gap-5 rounded-2xl border border-border bg-card p-6 transition-colors duration-200 hover:border-primary/40 motion-reduce:transition-none"
                  >
                    <div className="flex flex-col gap-2">
                      <h3 className="text-lg font-semibold tracking-tight text-foreground">
                        {project.title}
                      </h3>
                      <p className="text-sm sm:text-[15px] leading-relaxed text-foreground/75">
                        {project.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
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
                          "h-11 px-4 text-xs sm:text-sm",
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
                            "h-11 px-4 text-xs sm:text-sm",
                          )}
                        >
                          <Globe className="size-4" aria-hidden="true" />
                          <span>Abrir demonstração</span>
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Service FAQ — aligned with Home FAQ component */}
        <section
          id="faq"
          data-service-section
          className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-4 sm:px-6 py-16 sm:py-20 border-t border-border/70"
          aria-label="Perguntas frequentes"
        >
          <div className="flex flex-col gap-2.5 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
              {page.faqTitle}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-foreground/75">
              {page.faqDescription}
            </p>
          </div>

          <FaqAccordion
            items={page.faq}
            idPrefix="service-faq"
            defaultOpenIndex={0}
          />
        </section>

        {/* Conversion / Quote Section — centered funnel on Websites vs 12-col split on Systems */}
        <section
          id="orcamento"
          data-service-section
          className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-16 sm:py-24 border-t border-border/70"
        >
          {isSystemsPage ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-5 flex flex-col gap-5">
                <div className="flex flex-col gap-2.5">
                  <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                    {page.contactTitle}
                  </h2>
                  <p className="text-sm sm:text-base leading-relaxed text-foreground/75">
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
                      "w-full h-12 text-sm sm:text-base font-medium",
                    )}
                  >
                    <Whatsapp
                      variant="mono"
                      aria-hidden="true"
                      className="size-5!"
                    />
                    <span>{page.primaryCta}</span>
                    <ArrowUpRight
                      className="size-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </a>
                )}

                <div className="flex flex-row items-center justify-between gap-2 px-4 py-1.5 min-h-12 border border-border rounded-full bg-card/70">
                  <div className="flex items-center gap-2 min-w-0">
                    <Mail
                      className="size-4 shrink-0 text-foreground/70"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <a
                      href={`mailto:${CONTACT_DATA.email}`}
                      onClick={() =>
                        trackEvent("email_click", { location: page.slug })
                      }
                      className="text-sm truncate select-all hover:text-foreground dark:hover:text-primary transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
                    >
                      {CONTACT_DATA.email}
                    </a>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    className="h-11 px-3 text-xs shrink-0"
                    onClick={handleCopyEmail}
                    aria-label="Copiar e-mail"
                  >
                    {copiedEmail ? (
                      <>
                        <LottieCheck
                          size={16}
                          className="text-foreground dark:text-primary"
                        />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy
                          className="size-4"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        Copiar e-mail
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 sm:p-7">
                <FormEmail />
              </div>
            </div>
          ) : (
            <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
              <div className="flex flex-col gap-2.5 text-center items-center">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                  {page.contactTitle}
                </h2>
                <p className="max-w-xl text-sm sm:text-base leading-relaxed text-foreground/75">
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
                    "w-full h-12 text-sm sm:text-base font-medium",
                  )}
                >
                  <Whatsapp
                    variant="mono"
                    aria-hidden="true"
                    className="size-5!"
                  />
                  <span>{page.primaryCta}</span>
                  <ArrowUpRight
                    className="size-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </a>
              )}

              <div className="rounded-2xl border border-border bg-card p-5 sm:p-7">
                <FormEmail />
              </div>

              <div className="flex flex-row items-center justify-between gap-2 px-4 py-1.5 min-h-12 border border-border rounded-full bg-card/70">
                <div className="flex items-center gap-2 min-w-0">
                  <Mail
                    className="size-4 shrink-0 text-foreground/70"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <a
                    href={`mailto:${CONTACT_DATA.email}`}
                    onClick={() =>
                      trackEvent("email_click", { location: page.slug })
                    }
                    className="text-sm truncate select-all hover:text-foreground dark:hover:text-primary transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
                  >
                    {CONTACT_DATA.email}
                  </a>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  className="h-11 px-3 text-xs shrink-0"
                  onClick={handleCopyEmail}
                  aria-label="Copiar e-mail"
                >
                  {copiedEmail ? (
                    <>
                      <LottieCheck
                        size={16}
                        className="text-foreground dark:text-primary"
                      />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy
                        className="size-4"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      Copiar e-mail
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </section>
      </main>

      <footer className="w-full border-t border-border/70 bg-background">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 sm:px-6 py-10 md:flex-row md:items-center md:justify-between">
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
            className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-foreground/75"
          >
            <a
              href="/"
              className="inline-flex min-h-11 items-center hover:text-foreground dark:hover:text-primary transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
            >
              Portfólio
            </a>
            <a
              href="/criacao-de-sites-santa-maria/"
              aria-current={
                pageKey === "criacao-de-sites-santa-maria" ? "page" : undefined
              }
              className={cn(
                "inline-flex min-h-11 items-center transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm",
                pageKey === "criacao-de-sites-santa-maria"
                  ? "text-foreground font-medium"
                  : "hover:text-foreground dark:hover:text-primary",
              )}
            >
              Criação de Sites em Santa Maria
            </a>
            <a
              href="/desenvolvimento-sistemas-web/"
              aria-current={
                pageKey === "desenvolvimento-sistemas-web" ? "page" : undefined
              }
              className={cn(
                "inline-flex min-h-11 items-center transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm",
                pageKey === "desenvolvimento-sistemas-web"
                  ? "text-foreground font-medium"
                  : "hover:text-foreground dark:hover:text-primary",
              )}
            >
              Desenvolvimento de Sistemas Web
            </a>
            <a
              href="https://github.com/xXLuisHenriqueXx"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub de Luis Henrique Cardoso"
              className="inline-flex min-h-11 items-center gap-1.5 hover:text-foreground dark:hover:text-primary transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
            >
              <Github variant="mono" className="size-3.5" aria-hidden="true" />
              <span>GitHub</span>
            </a>
            <a
              href="https://www.linkedin.com/in/luis-henrique-cardoso-a2b833269/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn de Luis Henrique Cardoso"
              className="inline-flex min-h-11 items-center gap-1.5 hover:text-foreground dark:hover:text-primary transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
            >
              <Linkedin className="size-3.5" aria-hidden="true" />
              <span>LinkedIn</span>
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
};

export default ServicePage;
