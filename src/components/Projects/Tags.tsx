import { useTranslation } from "react-i18next";
import { BadgePlus, CheckCircle2, Loader, type LucideIcon } from "lucide-react";

import { cn } from "@src/lib/utils";

interface BaseTagProps {
  type: "in-progress" | "completed" | "new";
  label: string;
  icon: LucideIcon;
}
const BaseTag = ({ type, label, icon: Icon }: BaseTagProps) => {
  const { t } = useTranslation();

  return (
    <div className="absolute top-3 left-3 z-20 flex flex-row items-center gap-x-1.5 px-3 py-1.5 rounded-full bg-background/85 backdrop-blur-xs border border-border text-foreground">
      <Icon
        className={cn("size-3.5", {
          "text-primary": type === "in-progress",
          "text-projects": type === "completed",
          "text-graduation": type === "new",
        })}
        aria-hidden
      />
      <p className="text-xs font-medium">{t(label)}</p>
    </div>
  );
};

export const InProgressTag = () => (
  <BaseTag type="in-progress" label="projects.tags.0" icon={Loader} />
);

export const CompletedTag = () => (
  <BaseTag type="completed" label="projects.tags.1" icon={CheckCircle2} />
);

export const NewTag = () => (
  <BaseTag type="new" label="projects.tags.2" icon={BadgePlus} />
);
