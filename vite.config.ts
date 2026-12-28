import { defineConfig, loadEnv, type HtmlTagDescriptor, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { execSync } from "child_process";
import fs from "fs";
import path from "path";

const SITE_URL = "https://luishenriquecardoso.com.br/";
const BASE_PATH = "/";
const SERVICE_PAGE_SLUGS = [
  "criacao-de-sites-santa-maria",
  "desenvolvimento-sistemas-web",
] as const;
type ServicePageSlug = (typeof SERVICE_PAGE_SLUGS)[number];

interface ServicePageContent {
  slug: ServicePageSlug;
  path: string;
  canonical: string;
  title: string;
  description: string;
  breadcrumbName: string;
  kicker: string;
  h1: string;
  lead: string;
  whatsappPrefill: string;
  primaryCta: string;
  secondaryCta: string;
  siblingLabel: string;
  siblingHref: string;
  deliverablesTitle: string;
  deliverablesDescription: string;
  deliverables: Array<{ icon: string; title: string; description: string }>;
  processTitle: string;
  processDescription: string;
  processSteps: Array<{ step: string; title: string; description: string }>;
  stackTitle: string;
  stackDescription: string;
  stack: string[];
  featuredProjects: Array<{
    title: string;
    description: string;
    code: string;
    demo: string | null;
  }>;
  faqTitle: string;
  faqDescription: string;
  faq: Array<{ question: string; answer: string }>;
  contactTitle: string;
  contactDescription: string;
}

interface PtBrTranslations {
  home: {
    seoTitle: string;
    phrases: Array<{ pergunta: string; resposta: string }>;
    buttons: { projects: string; contact: string };
  };
  about: {
    heading: string;
    paragraphs: string[];
    toolsTitle: string;
    certificates: {
      title: string;
      aws: { name: string; description: string };
    };
  };
  skills: {
    header: { title: string; description: string };
    skillsTitles: string[];
  };
  projects: {
    header: { title: string; description: string };
    "expense-assistant": { description: string[] };
    "descubra-ct": { description: string[] };
    "save-tube": { description: string[] };
    "dev-pizza": { description: string[] };
    "petshop-monito": { description: string[] };
  };
  faq: {
    header: { title: string; description: string };
    items: Array<{ question: string; answer: string }>;
  };
  contact: {
    header: { title: string; description: string };
  };
  footer: {
    role: string;
    availability: string;
  };
}

function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function normalizeWhatsAppNumber(raw?: string): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 10) return null;
  if (digits.length === 10 || digits.length === 11) {
    return `55${digits}`;
  }
  return digits;
}

function resolveSitemapLastmod(): string {
  try {
    const commitDate = execSync("git log -1 --format=%cs", {
      cwd: import.meta.dirname,
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString("utf-8")
      .trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(commitDate)) {
      return commitDate;
    }
  } catch {
    // Fallback to build date when git history is unavailable
  }
  return new Date().toISOString().slice(0, 10);
}

function buildPrerenderedRootHtml(env: Record<string, string>): string {
  const ptBrPath = path.resolve(import.meta.dirname, "./src/i18n/pt-BR.json");
  const ptBr = JSON.parse(
    fs.readFileSync(ptBrPath, "utf-8"),
  ) as PtBrTranslations;

  const firstPhrase = ptBr.home.phrases[0] ?? {
    pergunta: "Precisa de um site novo?",
    resposta: "Chama o Luis.",
  };

  const projects = [
    {
      title: "Descubra o CT",
      description: ptBr.projects["descubra-ct"].description.join(" "),
      code: "https://github.com/xXLuisHenriqueXx/descubra/tree/feat/integration",
      demo: null as string | null,
    },
    {
      title: "Dev Pizza",
      description: ptBr.projects["dev-pizza"].description.join(" "),
      code: "https://github.com/xXLuisHenriqueXx/pizzaria_landing_page",
      demo: "https://xxluishenriquexx.github.io/pizzaria_landing_page/",
    },
    {
      title: "PetShop Monito",
      description: ptBr.projects["petshop-monito"].description.join(" "),
      code: "https://github.com/xXLuisHenriqueXx/petshop_frontend",
      demo: null as string | null,
    },
    {
      title: "SaveTube",
      description: ptBr.projects["save-tube"].description.join(" "),
      code: "https://github.com/xXLuisHenriqueXx/savetube",
      demo: null as string | null,
    },
    {
      title: "Expense Assistant",
      description: ptBr.projects["expense-assistant"].description.join(" "),
      code: "https://github.com/xXLuisHenriqueXx/expense_assistant",
      demo: null as string | null,
    },
  ];

  const aboutParagraphsHtml = ptBr.about.paragraphs
    .map(
      (p) =>
        `<p class="text-sm md:text-base leading-relaxed indent-8 text-foreground/90">${escapeHtml(p)}</p>`,
    )
    .join("");

  const projectsHtml = projects
    .map((project) => {
      const links = [
        `<a href="${escapeHtml(project.code)}" target="_blank" rel="noopener noreferrer">Código-fonte — ${escapeHtml(project.title)}</a>`,
        project.demo
          ? `<a href="${escapeHtml(project.demo)}" target="_blank" rel="noopener noreferrer">Demonstração — ${escapeHtml(project.title)}</a>`
          : "",
      ]
        .filter(Boolean)
        .join(" · ");

      return `<article><h3>${escapeHtml(project.title)}</h3><p>${escapeHtml(project.description)}</p><p>${links}</p></article>`;
    })
    .join("");

  const faqHtml = ptBr.faq.items
    .map(
      (item) =>
        `<article><h3>${escapeHtml(item.question)}</h3><p>${escapeHtml(item.answer)}</p></article>`,
    )
    .join("");

  const normalizedPhone = normalizeWhatsAppNumber(env.VITE_PHONE_NUMBER);
  const whatsappLinkHtml = normalizedPhone
    ? `<a href="https://wa.me/${escapeHtml(normalizedPhone)}" target="_blank" rel="noopener noreferrer">WhatsApp</a> · `
    : "";

  return `
    <div class="relative flex flex-col min-w-full min-h-screen overflow-x-clip">
      <header class="fixed top-0 left-0 right-0 z-50 bg-transparent border-b border-transparent">
        <nav aria-label="Navegação principal" class="flex flex-row justify-between items-center px-6 py-4">
          <a href="#home">Luis Henrique Cardoso</a>
          <div class="hidden lg:flex flex-row items-center gap-x-4 text-sm">
            <a href="#home">Início</a>
            <a href="#about">Sobre</a>
            <a href="#skills">Habilidades</a>
            <a href="#projects">Projetos</a>
            <a href="#contact">Contato</a>
          </div>
        </nav>
      </header>
      <main class="relative flex flex-col min-w-full flex-1">
        <section id="home" class="relative min-h-svh w-full overflow-hidden">
          <div class="relative flex min-h-svh w-full items-center justify-center px-6 py-28 text-center sm:px-10 lg:px-16 bg-primary text-primary-foreground">
            <h1 class="m-0">
              <span class="sr-only">${escapeHtml(ptBr.home.seoTitle)} — </span>
              <a href="#contact" class="inline-block max-w-[14ch] text-balance font-extrabold leading-[0.98] tracking-[-0.04em] text-[clamp(2.75rem,8.5vw,7.5rem)] rounded-2xl px-3 py-2">
                <span class="sr-only">${escapeHtml(firstPhrase.pergunta)} </span>
                ${escapeHtml(firstPhrase.resposta)}
              </a>
            </h1>
            <div class="absolute inset-x-0 bottom-20 z-10 flex justify-center px-6">
              <div class="flex w-full max-w-md flex-col items-stretch justify-center gap-3 sm:max-w-lg sm:flex-row">
                <a href="#projects" class="inline-flex flex-1 items-center justify-center min-h-12 px-6 rounded-full border border-primary-foreground/45 text-sm font-medium text-primary-foreground">${escapeHtml(ptBr.home.buttons.projects)}</a>
                <a href="#contact" class="inline-flex flex-1 items-center justify-center min-h-12 px-6 rounded-full bg-primary-foreground text-sm font-medium text-primary">${escapeHtml(ptBr.home.buttons.contact)}</a>
              </div>
            </div>
          </div>
        </section>
        <section id="about" class="relative grid grid-cols-1 lg:grid-cols-2 place-items-center self-center gap-10 w-full max-w-7xl py-24 px-6">
          <div class="flex flex-1 flex-col gap-y-4 w-full">
            <h2 class="text-sm font-semibold text-foreground/85">${escapeHtml(ptBr.about.heading)}</h2>
            ${aboutParagraphsHtml}
          </div>
          <div class="flex flex-1 flex-col gap-y-6 w-full">
            <h3>${escapeHtml(ptBr.about.toolsTitle)}</h3>
            <p>React, React Native, Next.js, TypeScript, TailwindCSS, Node.js, Fastify, NestJS, Prisma ORM, Jest, Docker, Git, PostgreSQL, MongoDB, Figma, AWS.</p>
            <h3>${escapeHtml(ptBr.about.certificates.title)}</h3>
            <h4>${escapeHtml(ptBr.about.certificates.aws.name)}</h4>
            <p>${escapeHtml(ptBr.about.certificates.aws.description)}</p>
          </div>
        </section>
        <section id="skills" class="relative flex flex-col items-center gap-y-6 w-full max-w-5xl mx-auto py-24 px-6">
          <h2>${escapeHtml(ptBr.skills.header.title)}</h2>
          <p>${escapeHtml(ptBr.skills.header.description)}</p>
          <p>${escapeHtml(ptBr.skills.skillsTitles.join(" · "))}</p>
        </section>
        <section id="projects" class="relative flex flex-col gap-y-6 w-full max-w-6xl mx-auto py-24 px-6">
          <h2>${escapeHtml(ptBr.projects.header.title)}</h2>
          <p>${escapeHtml(ptBr.projects.header.description)}</p>
          ${projectsHtml}
        </section>
        <section id="faq" class="flex flex-col gap-y-12 items-center w-full py-24 px-6">
          <div class="flex flex-col items-center gap-y-3 text-center max-w-xl">
            <h2 class="text-3xl md:text-4xl font-semibold tracking-tight">${escapeHtml(ptBr.faq.header.title)}</h2>
            <p class="text-sm md:text-base text-foreground/75">${escapeHtml(ptBr.faq.header.description)}</p>
          </div>
          <div class="w-full max-w-4xl border-y border-border divide-y divide-border">${faqHtml}</div>
        </section>
        <section id="contact" class="flex flex-col gap-y-4 items-center w-full max-w-5xl mx-auto py-24 px-6">
          <h2>${escapeHtml(ptBr.contact.header.title)}</h2>
          <p>${escapeHtml(ptBr.contact.header.description)}</p>
          <p>
            ${whatsappLinkHtml}<a href="mailto:luishenri567@gmail.com">luishenri567@gmail.com</a> ·
            <a href="https://github.com/xXLuisHenriqueXx" target="_blank" rel="noopener noreferrer">GitHub</a> ·
            <a href="https://www.linkedin.com/in/luis-henrique-cardoso-a2b833269/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </p>
        </section>
      </main>
      <footer class="w-full border-t border-border/60 py-8 px-6 text-center text-xs text-foreground/65">
        <p>Luis Henrique Cardoso — ${escapeHtml(ptBr.footer.role)} · ${escapeHtml(ptBr.footer.availability)}</p>
        <nav aria-label="Serviços">
          <a href="/criacao-de-sites-santa-maria/">Criação de Sites em Santa Maria</a> ·
          <a href="/desenvolvimento-sistemas-web/">Desenvolvimento de Sistemas Web</a>
        </nav>
      </footer>
    </div>
  `.trim();
}

function buildPrerenderedServiceHtml(
  slug: ServicePageSlug,
  env: Record<string, string>,
): string {
  const servicePagesPath = path.resolve(
    import.meta.dirname,
    "./src/content/servicePages.json",
  );
  const servicePages = JSON.parse(
    fs.readFileSync(servicePagesPath, "utf-8"),
  ) as Record<ServicePageSlug, ServicePageContent>;
  const page = servicePages[slug];

  const normalizedPhone = normalizeWhatsAppNumber(env.VITE_PHONE_NUMBER);
  const whatsappLinkHtml = normalizedPhone
    ? `<a href="https://wa.me/${escapeHtml(normalizedPhone)}?text=${encodeURIComponent(page.whatsappPrefill)}" target="_blank" rel="noopener noreferrer">${escapeHtml(page.primaryCta)}</a> · `
    : "";

  const deliverablesHtml = page.deliverables
    .map(
      (item) =>
        `<article><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description)}</p></article>`,
    )
    .join("");

  const processHtml = page.processSteps
    .map(
      (step) =>
        `<li><span>${escapeHtml(step.step)}</span><h3>${escapeHtml(step.title)}</h3><p>${escapeHtml(step.description)}</p></li>`,
    )
    .join("");

  const projectsHtml = page.featuredProjects
    .map((project) => {
      const links = [
        `<a href="${escapeHtml(project.code)}" target="_blank" rel="noopener noreferrer">Código-fonte — ${escapeHtml(project.title)}</a>`,
        project.demo
          ? `<a href="${escapeHtml(project.demo)}" target="_blank" rel="noopener noreferrer">Demonstração — ${escapeHtml(project.title)}</a>`
          : "",
      ]
        .filter(Boolean)
        .join(" · ");
      return `<article><h3>${escapeHtml(project.title)}</h3><p>${escapeHtml(project.description)}</p><p>${links}</p></article>`;
    })
    .join("");

  const faqHtml = page.faq
    .map(
      (item) =>
        `<article><h3>${escapeHtml(item.question)}</h3><p>${escapeHtml(item.answer)}</p></article>`,
    )
    .join("");

  return `
    <div class="relative flex flex-col min-w-full min-h-screen overflow-x-clip bg-background text-foreground">
      <header class="sticky top-0 z-50 border-b border-border bg-background/90">
        <div class="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 min-h-16 py-2.5">
          <a href="/" class="text-sm font-semibold tracking-tight text-foreground">Luis Henrique Cardoso</a>
          <nav aria-label="Navegação de serviços" class="flex items-center gap-3 text-xs sm:text-sm text-foreground/75">
            <a href="/">Portfólio</a>
            <a href="${escapeHtml(page.siblingHref)}">${escapeHtml(page.siblingLabel)}</a>
            <a href="#orcamento" class="inline-flex h-11 items-center rounded-full bg-primary px-4 font-medium text-primary-foreground">Orçamento</a>
          </nav>
        </div>
      </header>
      <main class="flex-1 w-full">
        <section class="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 sm:px-6 pt-10 pb-16 sm:pt-16 sm:pb-20">
          <nav aria-label="Breadcrumb" class="flex flex-wrap items-center gap-1.5 text-xs text-foreground/65">
            <a href="/">Início</a> / <span class="text-foreground/90 font-medium">${escapeHtml(page.breadcrumbName)}</span>
          </nav>
          <div class="flex flex-col gap-5 sm:gap-6 max-w-3xl">
            <p class="border-l-2 border-primary pl-3 text-xs sm:text-sm font-medium text-foreground/75">${escapeHtml(page.kicker)}</p>
            <h1 class="text-[clamp(2rem,4.5vw,3.375rem)] font-semibold tracking-[-0.025em] leading-[1.08] text-balance text-foreground">${escapeHtml(page.h1)}</h1>
            <p class="max-w-2xl text-base sm:text-lg leading-relaxed text-foreground/80">${escapeHtml(page.lead)}</p>
            <p class="text-sm text-foreground/80">${whatsappLinkHtml}<a href="#orcamento">${escapeHtml(page.secondaryCta)}</a></p>
          </div>
        </section>
        <section class="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 sm:px-6 py-16 sm:py-20 border-t border-border/70">
          <h2 class="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">${escapeHtml(page.deliverablesTitle)}</h2>
          <p class="max-w-2xl text-sm sm:text-base text-foreground/75">${escapeHtml(page.deliverablesDescription)}</p>
          ${deliverablesHtml}
        </section>
        <section class="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 sm:px-6 py-16 sm:py-20 border-t border-border/70">
          <h2 class="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">${escapeHtml(page.processTitle)}</h2>
          <p class="max-w-2xl text-sm sm:text-base text-foreground/75">${escapeHtml(page.processDescription)}</p>
          <ol>${processHtml}</ol>
        </section>
        <section class="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 sm:px-6 py-16 sm:py-20 border-t border-border/70">
          <h2 class="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">${escapeHtml(page.stackTitle)}</h2>
          <p class="max-w-2xl text-sm sm:text-base text-foreground/75">${escapeHtml(page.stackDescription)}</p>
          <p class="text-sm text-foreground/80">${escapeHtml(page.stack.join(" · "))}</p>
          ${projectsHtml}
          <p><a href="/#projects">Ver todos os projetos no portfólio completo</a></p>
        </section>
        <section id="faq" class="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 sm:px-6 py-16 sm:py-20 border-t border-border/70">
          <h2 class="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">${escapeHtml(page.faqTitle)}</h2>
          <p class="max-w-2xl text-sm sm:text-base text-foreground/75">${escapeHtml(page.faqDescription)}</p>
          <div class="w-full border-y border-border divide-y divide-border">${faqHtml}</div>
        </section>
        <section id="orcamento" class="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 sm:px-6 py-16 sm:py-24 border-t border-border/70">
          <h2 class="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">${escapeHtml(page.contactTitle)}</h2>
          <p class="max-w-2xl text-sm sm:text-base text-foreground/75">${escapeHtml(page.contactDescription)}</p>
          <p class="text-sm text-foreground/80">
            ${whatsappLinkHtml}<a href="mailto:luishenri567@gmail.com">luishenri567@gmail.com</a> ·
            <a href="https://github.com/xXLuisHenriqueXx" target="_blank" rel="noopener noreferrer">GitHub</a> ·
            <a href="https://www.linkedin.com/in/luis-henrique-cardoso-a2b833269/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </p>
        </section>
      </main>
      <footer class="w-full border-t border-border/70 py-10 px-4 sm:px-6 text-xs text-foreground/65">
        <div class="mx-auto flex w-full max-w-6xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <p>Luis Henrique Cardoso — Desenvolvedor Web e Full Stack · Santa Maria - RS</p>
          <nav aria-label="Navegação do rodapé">
            <a href="/">Portfólio</a> ·
            <a href="/criacao-de-sites-santa-maria/">Criação de Sites em Santa Maria</a> ·
            <a href="/desenvolvimento-sistemas-web/">Desenvolvimento de Sistemas Web</a>
          </nav>
        </div>
      </footer>
    </div>
  `.trim();
}

function preloadInterFontPlugin(): Plugin {
  return {
    name: "preload-inter-font",
    enforce: "post",
    transformIndexHtml(html, ctx) {
      const bundle = ctx.bundle;
      if (!bundle) return html;

      const fontAsset = Object.keys(bundle).find(
        (fileName) =>
          fileName.includes("inter-latin-wght-normal") &&
          fileName.endsWith(".woff2"),
      );
      if (!fontAsset) return html;

      const href = `${BASE_PATH}${fontAsset.replace(/^\/+/, "")}`;
      return {
        html,
        tags: [
          {
            tag: "link",
            attrs: {
              rel: "preload",
              as: "font",
              type: "font/woff2",
              href,
              crossorigin: "anonymous",
            },
            injectTo: "head",
          },
        ],
      };
    },
  };
}

function seoBuildPlugin(env: Record<string, string>): Plugin {
  return {
    name: "seo-build-plugin",
    enforce: "post",
    generateBundle() {
      const lastmod = resolveSitemapLastmod();
      const urls = [
        SITE_URL,
        ...SERVICE_PAGE_SLUGS.map((slug) => `${SITE_URL}${slug}/`),
      ];
      const urlEntries = urls
        .map(
          (loc) => `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
  </url>`,
        )
        .join("\n");
      const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>
`;
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: sitemapXml,
      });
    },
    transformIndexHtml(html, ctx) {
      const tags: HtmlTagDescriptor[] = [];

      const hasGoogleVerification =
        /<meta\b[^>]*name=["']google-site-verification["']/i.test(html);
      const googleVerification = env.VITE_GOOGLE_SITE_VERIFICATION?.trim();
      if (googleVerification && !hasGoogleVerification) {
        tags.push({
          tag: "meta",
          attrs: {
            name: "google-site-verification",
            content: googleVerification,
          },
          injectTo: "head",
        });
      }

      const hasBingVerification =
        /<meta\b[^>]*name=["']msvalidate\.01["']/i.test(html);
      const bingVerification = env.VITE_BING_SITE_VERIFICATION?.trim();
      if (bingVerification && !hasBingVerification) {
        tags.push({
          tag: "meta",
          attrs: {
            name: "msvalidate.01",
            content: bingVerification,
          },
          injectTo: "head",
        });
      }

      let nextHtml = html;
      if (ctx.bundle) {
        const normalizedPath = (ctx.path || "").replaceAll("\\", "/");
        const matchedSlug = SERVICE_PAGE_SLUGS.find((slug) =>
          normalizedPath.includes(`/${slug}/`),
        );
        const prerendered = matchedSlug
          ? buildPrerenderedServiceHtml(matchedSlug, env)
          : buildPrerenderedRootHtml(env);
        nextHtml = nextHtml.replace(
          '<div id="root"></div>',
          `<div id="root">${prerendered}</div>`,
        );
      }

      return { html: nextHtml, tags };
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    base: BASE_PATH,
    plugins: [
      react(),
      tailwindcss(),
      preloadInterFontPlugin(),
      seoBuildPlugin(env),
    ],
    build: {
      sourcemap: false,
      rollupOptions: {
        input: {
          main: path.resolve(import.meta.dirname, "index.html"),
          criacaoDeSitesSantaMaria: path.resolve(
            import.meta.dirname,
            "criacao-de-sites-santa-maria/index.html",
          ),
          desenvolvimentoSistemasWeb: path.resolve(
            import.meta.dirname,
            "desenvolvimento-sistemas-web/index.html",
          ),
        },
      },
    },
    resolve: {
      alias: {
        "@src": path.resolve(import.meta.dirname, "./src"),
      },
    },
  };
});
