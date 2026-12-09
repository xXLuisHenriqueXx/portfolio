import { useTranslation } from "react-i18next";
import {
  Blocks,
  BriefcaseBusiness,
  GraduationCap,
  RefreshCw,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@src/lib/utils";

interface BaseTagProps {
  type: "diary" | "projects" | "graduation" | "study";
  label: string;
  icon: LucideIcon;
}

export const BaseTag = ({ type, label, icon: Icon }: BaseTagProps) => {
  const { t } = useTranslation();

  return (
    <div
      className={cn(
        "flex flex-row items-center gap-x-1.5 transition-transform duration-200 ease-out group-hover/skill:translate-y-0.5 motion-reduce:transition-none",
        {
          "text-primary": type === "diary",
          "text-projects": type === "projects",
          "text-graduation": type === "graduation",
          "text-study": type === "study",
        },
      )}
    >
      <Icon
        className="size-3.5 transition-transform duration-200 ease-out group-hover/skill:scale-110 motion-reduce:transition-none"
        aria-hidden
      />
      <p
        className={cn(
          "px-2 py-1 rounded-lg text-[10px] font-semibold transition-colors duration-200",
          {
            "bg-primary/20 group-hover/skill:bg-primary/30": type === "diary",
            "bg-projects/20 group-hover/skill:bg-projects/30":
              type === "projects",
            "bg-graduation/20 group-hover/skill:bg-graduation/30":
              type === "graduation",
            "bg-study/20 group-hover/skill:bg-study/30": type === "study",
          },
        )}
      >
        {t(label)}
      </p>
    </div>
  );
};

export const DiaryTag = () => (
  <BaseTag type="diary" label="skills.tags.0" icon={RefreshCw} />
);

export const ProjectsTag = () => (
  <BaseTag type="projects" label="skills.tags.1" icon={BriefcaseBusiness} />
);

export const GraduationTag = () => (
  <BaseTag type="graduation" label="skills.tags.2" icon={GraduationCap} />
);

export const StudyTag = () => (
  <BaseTag type="study" label="skills.tags.3" icon={Blocks} />
);
