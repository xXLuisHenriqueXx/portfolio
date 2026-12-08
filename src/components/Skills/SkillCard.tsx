import SpotlightCard from "@src/components/ui/SpotlightCard";

import type { SkillItem } from "@src/static/data/Skills.data";

interface Props {
  data: SkillItem;
}

const SkillCard = ({ data }: Props) => {
  return (
    <SpotlightCard className="group/skill flex flex-col items-center justify-center gap-y-4 w-36 p-4 hover:-translate-y-1">
      <div className="relative z-10 flex flex-col items-center gap-y-2">
        <data.icon
          className="size-10 text-primary transition-transform duration-200 ease-out group-hover/skill:-translate-y-0.5 group-hover/skill:scale-110 motion-reduce:transition-none"
          variant="mono"
          aria-hidden
        />

        <p className="text-xs font-semibold text-foreground/90 transition-colors duration-200 group-hover/skill:text-foreground">
          {data.name}
        </p>
      </div>

      <div className="relative z-10">
        <data.tag />
      </div>
    </SpotlightCard>
  );
};

export default SkillCard;
