import { useRef } from "react";
import { useTranslation } from "react-i18next";

import { Separator } from "@src/components/ui/Separator";
import { gsap, useGSAP } from "@src/lib/gsap";
import { MEDIA_QUERIES } from "@src/constants/motion";
import Text from "./Text";
import Ticket from "./Ticket";
import Tools from "./Tools";
import Certificates from "./Certificates";

import { ABOUT_DATA } from "@src/static/data/About.data";

const About = () => {
  const { t } = useTranslation();
  const { paragraphs, ticket, tools, certificates } = ABOUT_DATA;
  const sectionRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: MEDIA_QUERIES.desktop,
          reducedMotion: MEDIA_QUERIES.reducedMotion,
        },
        (context) => {
          const { isDesktop, reducedMotion } = context.conditions ?? {};
          if (!isDesktop || reducedMotion) return;

          gsap.fromTo(
            "[data-about-parallax='text']",
            { y: -14 },
            {
              y: 14,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            },
          );

          gsap.fromTo(
            "[data-about-parallax='showcase']",
            { y: 28 },
            {
              y: -28,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            },
          );
        },
      );

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative grid grid-cols-1 lg:grid-cols-2 place-items-center self-center gap-10 w-full max-w-7xl py-24 px-6"
      aria-label={t("about-a11y.section")}
    >
      <div
        data-about-parallax="text"
        className="flex flex-1 flex-col gap-y-8 w-full"
      >
        <Text items={paragraphs} />
      </div>

      <Separator className="lg:hidden" aria-hidden />

      <div
        data-about-parallax="showcase"
        className="flex flex-1 flex-col gap-y-8 w-full"
      >
        <Ticket items={ticket} />
        <Tools items={tools} />
        <Certificates items={certificates} />
      </div>
    </section>
  );
};

export default About;
