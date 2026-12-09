# SEO & Performance Changelog — Portfólio Luis Henrique Cardoso

## 2026-12-09 — Auditoria Inicial e Implementação Técnica de SEO, Performance e Mobile

- **URL auditada e configurada:** `https://xxluishenriquexx.github.io/portfolio/`
- **Foco principal de ranqueamento:** `Luis Henrique Cardoso Desenvolvedor` e variações ligadas a desenvolvimento web, full stack, mobile e software.
- **Área de atuação declarada:** Atendimento remoto para todo o Brasil e projetos internacionais.

### Mudanças Aplicadas

#### 1. Descoberta, Indexação e Pré-renderização
- Adicionada tag `<link rel="canonical" href="https://xxluishenriquexx.github.io/portfolio/" />`, `<meta name="robots" content="index, follow, max-image-preview:large" />`, `<meta name="author">` e `<meta name="theme-color">` em `index.html`.
- Configurada injeção condicional no build (`vite.config.ts`) para meta tags de verificação do Google Search Console (`VITE_GOOGLE_SITE_VERIFICATION`) e Bing Webmaster Tools (`VITE_BING_SITE_VERIFICATION`) via secrets/variables no `.github/workflows/deploy.yml`.
- Implementada pré-renderização estática do conteúdo principal em `dist/index.html` no build (`seoBuildPlugin` em `vite.config.ts`), garantindo que H1, sobre, serviços, tecnologias, projetos, contatos e rodapé existam no HTML inicial HTTP 200 sem depender de execução de JS.
- Adicionado fallback ocioso (`requestIdleCallback` / `setTimeout`) em `src/App.tsx` para garantir que crawlers que executam JS sem interação montem as seções abaixo da dobra (`About`, `Skills`, `Projects`, `Contact`, `Footer`).

#### 2. Rastreamento, Sitemap, Landmarks e 404
- Criado `public/robots.txt` liberando rastreamento e referenciando o sitemap.
- Configurada geração automática de `dist/sitemap.xml` em `vite.config.ts` com URL absoluta HTTPS e `<lastmod>` atualizado a cada build.
- Criado `public/404.html` com `<meta name="robots" content="noindex, follow">`, visual alinhado ao tema do portfólio e retorno direto para `/portfolio/`.
- Convertidos links internos de navegação e CTAs para `<a href="#...">` semânticos (`Navbar/Logo.tsx`, `Navbar/DesktopLinks.tsx`, `Navbar/MobileMenu.tsx`, `Home/UserActions.tsx`), corrigida a estrutura de landmarks (`<header>` fora de `<main>`) e adicionado `<footer>` semântico (`src/components/Footer/index.tsx`).

#### 3. Bing e IndexNow
- Criado arquivo de chave IndexNow em `public/7f3c9a4e1b8d42c6a5e09f2b6d8c3a1e.txt`.
- Criado script `scripts/notify-indexnow.mjs` usando `keyLocation` explícito sob `/portfolio/` (compatível com Project Sites do GitHub Pages).
- Adicionado passo pós-deploy não bloqueante (`continue-on-error: true`) em `.github/workflows/deploy.yml`.

#### 4. Conteúdo, Intenção de Busca, JSON-LD e Compartilhamento
- Atualizados `<title>` e `<meta name="description">` para alinhamento natural à busca `"Luis Henrique Cardoso Desenvolvedor"` (Full Stack & Mobile, serviços e atendimento remoto).
- Estabilizado um único `<h1>` semântico em `src/components/Home/HeroPhrase.tsx` preservando a estética original do pêndulo interativo, e corrigida a hierarquia `h2` → `h3` → `h4` em `About`.
- Atualizados textos em `src/i18n/pt-BR.json` e `src/i18n/en-US.json` detalhando serviços oferecidos, atendimento remoto (Brasil e exterior) e caminho claro para orçamento.
- Adicionados dados estruturados `JSON-LD` (`Person` + `WebSite` em `@graph`, incluindo `jobTitle`, `url`, `email`, `knowsAbout`, `areaServed` e `sameAs` para GitHub e LinkedIn).
- Criada imagem Open Graph real `public/og-image.png` (`1200x630`, 94 KB) e adicionadas tags Open Graph (`og:*`) e Twitter Cards (`twitter:*`) com URLs absolutas em HTTPS.

#### 5. Mobile, WhatsApp, Core Web Vitals e Eventos de Conversão
- Corrigida montagem do link de WhatsApp em `src/static/data/Contact.data.ts`: sanitização de dígitos, prefixação automática do DDI `55` quando o número vier com 10–11 dígitos, remoção de acento combinante (`Olá`), correção do rótulo `"WhatsApp"` e proteção contra `wa.me/undefined`.
- Adicionada passagem de `VITE_PHONE_NUMBER` no build do `.github/workflows/deploy.yml`.
- Corrigido envio do formulário em `src/components/Contact/FormEmail.tsx` trocando `window.open("mailto:...", "_blank")` por `window.location.href = mailtoUrl` (evita aba em branco e bloqueio de popup no mobile).
- Corrigido HTML inválido (`<Button>` dentro de `<a>`) em `Contact/QuickAccessButtons.tsx` e `Projects/Modal.tsx`, e ajustada a grade dos botões sociais no mobile (`grid-cols-1 sm:grid-cols-3`).
- Adicionado link clicável `mailto:` no endereço de e-mail e fallback de cópia em `Contact/index.tsx`.
- **LCP:** `<link rel="preload">` da fonte Inter movido para depois de `<meta charset="UTF-8" />` + conteúdo inicial pré-renderizado em `dist/index.html`.
- **CLS:** Adicionados `width={34}` e `height={40}` no logo (`Navbar/Logo.tsx`) e realinhamento de âncora após montagem de seções lazy (`src/utils/scrollToSection.ts`).
- **INP / Bundle:** Throttling com `requestAnimationFrame` no scroll de `CustomCursor.tsx` e no `pointermove` de `ProjectCard.tsx`; `LottieCheck.tsx` substituído por SVG animado leve em CSS (eliminando ~169 KB de `lottie_light` do bundle sem alterar o visual).
- Criado módulo neutro `src/utils/analytics.ts` disparando eventos padronizados (`contact_form_submit`, `whatsapp_click`, `email_copy`, `email_click`, `social_click`, `project_code_click`, `project_demo_click`) apenas se um provedor de analytics já estiver carregado.

### Validação Local Executada
- `tsc -b`: passou sem erros.
- `vite build`: passou em 4,39s gerando `dist/index.html` (15,45 KB pré-renderizado), `dist/sitemap.xml`, `dist/robots.txt`, `dist/404.html`, `dist/og-image.png` e `dist/7f3c9a4e1b8d42c6a5e09f2b6d8c3a1e.txt`, sem `lottie_light` em `dist/assets/`.
- `eslint .`: 0 erros nos arquivos alterados (permanece 1 erro pré-existente em `src/hooks/usePendulumPhysics.ts:842`, fora do escopo desta alteração).
- `node --check scripts/notify-indexnow.mjs`: passou sem erros.
- *Opcional futuro:* rodar `yarn remove cn lottie-web` localmente quando desejar limpar as dependências não utilizadas de `package.json` e `yarn.lock`.

### Indicadores para Acompanhar na Próxima Revisão (30 / 60 / 90 dias)
1. **Google Search Console:**
   - Status de indexação de `https://xxluishenriquexx.github.io/portfolio/` e canônica escolhida pelo Google (deve coincidir com a declarada).
   - Impressões, cliques, CTR e posição média para `"Luis Henrique Cardoso Desenvolvedor"`, `"Luis Henrique Cardoso"`, `"Luis Henrique Desenvolvedor Full Stack"` e variações.
   - Relatório de Principais Métricas da Web (Mobile e Desktop).
2. **Bing Webmaster Tools & IndexNow:**
   - Indexação da URL e confirmação de recebimento dos envios via IndexNow após cada deploy na `main`.
3. **Core Web Vitals (PageSpeed Insights — Mobile e Desktop):**
   - **LCP** ≤ 2,5s | **INP** ≤ 200ms | **CLS** ≤ 0,1.
4. **Conversão e Contatos:**
   - Contatos recebidos via formulário/e-mail e WhatsApp (e eventos de conversão caso ative uma ferramenta de analytics futuramente).
