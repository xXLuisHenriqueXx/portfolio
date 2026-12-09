import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { useScrollReveal } from "@src/hooks/useScrollReveal";
import { MOTION_STAGGER } from "@src/constants/motion";

interface Props {
  items: string[];
}

const Text = ({ items }: Props) => {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement | null>(null);

  useScrollReveal(containerRef, {
    selector: "[data-reveal-paragraph]",
    stagger: MOTION_STAGGER.list,
  });

  return (
    <div ref={containerRef} className="flex flex-1 flex-col gap-y-3">
      <h2
        data-reveal-paragraph
        className="text-sm font-semibold text-foreground/85"
      >
        {t("about.heading")}
      </h2>
      {items.map((item, index) => (
        <p
          key={index}
          data-reveal-paragraph
          className="text-sm md:text-base leading-relaxed indent-8 text-foreground/90"
        >
          {t(item)}
        </p>
      ))}
    </div>
  );
};

export default Text;
