import { useRef } from "react";
import { useTranslation } from "react-i18next";

import SpotlightCard from "@src/components/ui/SpotlightCard";
import { useScrollReveal } from "@src/hooks/useScrollReveal";
import { MOTION_STAGGER } from "@src/constants/motion";

import type { AboutTool } from "@src/static/data/About.data";

interface Props {
  items: AboutTool[];
}

const Tools = ({ items }: Props) => {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement | null>(null);

  useScrollReveal(containerRef, {
    selector: "[data-reveal-tool]",
    stagger: MOTION_STAGGER.micro,
  });

  return (
    <div ref={containerRef} className="flex flex-1 flex-col gap-y-3">
      <h3 className="text-sm font-semibold text-foreground/85">
        {t("about.toolsTitle")}
      </h3>

      <ul className="flex flex-row flex-wrap gap-2">
        {items.map(({ name, icon: Icon }) => (
          <li key={name} data-reveal-tool>
            <SpotlightCard className="group/tool flex flex-row items-center gap-x-2 px-3.5 py-2 rounded-xl">
              <Icon
                className="size-5 text-primary transition-transform duration-200 ease-out group-hover/tool:scale-110 group-hover/tool:-rotate-6 motion-reduce:transition-none"
                variant="mono"
                aria-hidden
              />

              <p className="text-sm text-foreground/90">{name}</p>
            </SpotlightCard>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Tools;
