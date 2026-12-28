# Luis Henrique | Portfolio

<div style="display: inline_block">
  <img src="https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/react/default.svg" alt="React" width="24" height="24" />
  &nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/typescript/default.svg" alt="TypeScript" width="24" height="24" />
  &nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/vite/default.svg" alt="Vite" width="24" height="24" />
  &nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/tailwind-css/default.svg" alt="Tailwind CSS" width="24" height="24" />
  &nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/motion/dark.svg" alt="Motion" width="24" height="24" />
  &nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/lucide/default.svg" alt="Lucide" width="24" height="24" />
  &nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/i18next/default.svg" alt="i18next" width="24" height="24" />
</div>
<br />

**A personal developer portfolio showcasing projects, technical skills, experience, and professional background through a modern and interactive interface.**
This project was built to present my work, development experience, and technical interests in a centralized place. It focuses on responsive design, smooth interactions, accessibility, and a clean user experience.

## Features
### Portfolio Sections
- **Home** — Introduction and professional presentation.
- **About** — Background, professional experience, tools, and certifications.
- **Skills** — Overview of technical skills and technologies.
- **Projects** — Project showcase with category filtering and detailed project modals.
- **FAQ** — Accessible accordion answering common commercial and technical questions.
- **Contact** — WhatsApp CTA, quote form with WhatsApp/email flows, copy-email action, and social links.

### Interactive Experience
- Active section detection for navigation synchronization.
- Animated transitions and scroll-based visual effects.
- Interactive technology logo carousel.
- Project filtering by category.
- Detailed project modal.
- Responsive layouts for desktop and mobile devices.
- Reusable and composable UI components.

### Internationalization
- Multi-language support using i18next and react-i18next.
- Translation-based content management.
- Localized interface content and accessibility labels.

### Contact Form
- Primary submission via WhatsApp (`wa.me`) when `VITE_PHONE_NUMBER` is configured, with automatic `mailto:` fallback and one-click message/email copy.
- Form state management with React Hook Form.
- Schema validation using Zod.
- Accessible feedback alerts and neutral analytics event dispatching.

### Deployment & SEO
- Deployed on **Cloudflare Pages** at [https://luishenriquecardoso.com.br/](https://luishenriquecardoso.com.br/) via GitHub Actions (`cloudflare/wrangler-action@v3`) on `main`.
- Built with `yarn build`, generating pre-rendered SEO HTML, `sitemap.xml`, font preload tags, security/cache `_headers`, and optional IndexNow notification.

## License
This project is a personal portfolio developed by Luis Henrique. All rights to personal content, images, and branding are reserved by their respective owners.

---

**Designed and developed by Luis Henrique.**
