import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { ArrowUpRight, Globe, SaveOff } from "lucide-react";
import { Github } from "@thesvg/react";

import { Button, buttonVariants } from "@src/components/ui/Button";
import { Card } from "@src/components/ui/Card";
import { usePrefersReducedMotion } from "@src/hooks/usePrefersReducedMotion";
import { cn } from "@src/lib/utils";
import { trackEvent } from "@src/utils/analytics";

import type { ProjectItem } from "@src/static/data/Projects.data";

interface Props {
  data: ProjectItem;
  index: number;
  total: number;
  isActive: boolean;
  isInteractive: boolean;
  setShowModal: (showModal: boolean) => void;
  setSelectedProject: (project: ProjectItem) => void;
}

const MAX_TILT_DEG = 2.5;

const ProjectCard = ({
  data,
  index,
  total,
  isActive,
  isInteractive,
  setShowModal,
  setSelectedProject,
}: Props) => {
  const { t } = useTranslation();
  const prefersReducedMotion = usePrefersReducedMotion();
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const tiltRafRef = useRef<number | null>(null);
  const pendingPointerRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    return () => {
      if (tiltRafRef.current !== null) {
        cancelAnimationFrame(tiltRafRef.current);
      }
    };
  }, []);

  const handlePointerMove: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if (!tiltRef.current || !isInteractive || e.pointerType !== "mouse") return;
    if (prefersReducedMotion) return;

    pendingPointerRef.current = { x: e.clientX, y: e.clientY };
    if (tiltRafRef.current !== null) return;

    tiltRafRef.current = requestAnimationFrame(() => {
      tiltRafRef.current = null;
      const el = tiltRef.current;
      const point = pendingPointerRef.current;
      if (!el || !point) return;

      const rect = el.getBoundingClientRect();
      const px = (point.x - rect.left) / rect.width - 0.5;
      const py = (point.y - rect.top) / rect.height - 0.5;
      const rotateY = px * MAX_TILT_DEG * 2;
      const rotateX = -py * MAX_TILT_DEG * 2;

      el.style.transform = `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    });
  };

  const handlePointerLeave = () => {
    if (tiltRafRef.current !== null) {
      cancelAnimationFrame(tiltRafRef.current);
      tiltRafRef.current = null;
    }
    pendingPointerRef.current = null;
    const el = tiltRef.current;
    if (!el) return;
    el.style.transform = "";
  };

  const openDetails = () => {
    setSelectedProject(data);
    setShowModal(true);
  };

  const chapterNumber = String(index + 1).padStart(2, "0");
  const totalLabel = String(total).padStart(2, "0");

  return (
    <Card
      ref={tiltRef}
      data-cursor="project"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "relative grid grid-cols-1 lg:grid-cols-12 items-stretch gap-3.5 sm:gap-5 lg:gap-7 w-full h-full p-3.5 sm:p-5 lg:p-6 rounded-3xl border border-border bg-card transition-[transform,border-color,box-shadow] duration-300 ease-out hover:border-primary/40 hover:shadow-xl hover:shadow-black/10 motion-reduce:transition-none",
        !isInteractive && "pointer-events-none",
      )}
    >
      {/* Visual preview column */}
      <div
        onClick={isInteractive ? openDetails : undefined}
        className="relative lg:col-span-7 h-36 sm:h-48 lg:h-full min-h-36 lg:min-h-80 rounded-2xl overflow-hidden bg-background/50 border border-border/60 cursor-pointer"
      >
        <data.tag />

        {data.image ? (
          <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover/card:scale-104 motion-reduce:transition-none">
            <img
              data-story-img
              className="w-full h-full object-cover"
              src={data.image}
              alt={t(data.imageAlt)}
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              width={640}
              height={400}
            />
          </div>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 w-full h-full bg-background/70">
            <SaveOff className="size-14 text-foreground/25" aria-hidden />
            <span className="text-xs font-medium text-foreground/65 tabular-nums">
              {chapterNumber} / {totalLabel}
            </span>
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-background/75 via-background/25 to-transparent pointer-events-none z-10" />
      </div>

      {/* Narrative / storytelling column */}
      <div className="lg:col-span-5 flex flex-col justify-between gap-y-3 lg:py-1 min-h-0">
        <div className="flex flex-col gap-y-2 sm:gap-y-2.5 min-h-0">
          <div className="flex items-center justify-between gap-2 text-xs text-foreground/65 tabular-nums">
            <span className="font-semibold text-primary">
              {chapterNumber} / {totalLabel}
            </span>
            <span>{data.createDate}</span>
          </div>

          <h3 className="text-lg sm:text-2xl lg:text-3xl font-semibold tracking-tight text-foreground">
            {data.title}
          </h3>

          <p className="text-xs sm:text-sm leading-relaxed text-foreground/75 line-clamp-2 sm:line-clamp-3 lg:line-clamp-5">
            {t(data.description[0])}
          </p>

          <ul className="flex flex-row flex-wrap gap-1.5 pt-0.5">
            {data.technologies.map((technology, techIndex) => (
              <li
                key={techIndex}
                className="inline-flex items-center gap-1.5 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg bg-background/70 border border-border/80 text-[11px] sm:text-xs text-foreground/85"
              >
                <technology.icon
                  className="size-3.5 text-primary"
                  variant="mono"
                  aria-hidden
                />
                <span>{technology.name}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-row items-center gap-2 pt-1">
          <Button
            className="flex-1"
            magnetic={isActive}
            tabIndex={isInteractive ? 0 : -1}
            onClick={openDetails}
          >
            {t("projects.details")}
            <ArrowUpRight className="size-4" aria-hidden />
          </Button>

          {data.code && (
            <a
              href={data.code}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={isInteractive ? 0 : -1}
              onClick={() =>
                trackEvent("project_code_click", {
                  project: data.title,
                  location: "card",
                })
              }
              aria-label={`${t("projects-a11y.goToSourceCode")} - ${data.title}`}
              className={buttonVariants({ variant: "outline", size: "icon" })}
            >
              <Github variant="mono" aria-hidden />
            </a>
          )}

          {data.demo && (
            <a
              href={data.demo}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={isInteractive ? 0 : -1}
              onClick={() =>
                trackEvent("project_demo_click", {
                  project: data.title,
                  location: "card",
                })
              }
              aria-label={`${t("projects-a11y.goToDemo")} - ${data.title}`}
              className={buttonVariants({ variant: "outline" })}
            >
              <Globe aria-hidden />
              <span>{t("projects.buttons.demoShort")}</span>
            </a>
          )}
        </div>
      </div>
    </Card>
  );
};

export default ProjectCard;
