import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { SaveOff } from "lucide-react";

import { Button } from "@src/components/ui/Button";
import { Card } from "@src/components/ui/Card";
import { gsap, useGSAP } from "@src/lib/gsap";
import { MEDIA_QUERIES, MOTION_DISTANCE } from "@src/constants/motion";

import type { ProjectItem } from "@src/static/data/Projects.data";

interface Props {
  data: ProjectItem;
  setShowModal: (showModal: boolean) => void;
  setSelectedProject: (project: ProjectItem) => void;
}

const MAX_TILT_DEG = 3.5;

const ProjectCard = ({ data, setShowModal, setSelectedProject }: Props) => {
  const { t } = useTranslation();
  const cardRef = useRef<HTMLLIElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  useGSAP(
    () => {
      const card = cardRef.current;
      const img = imageRef.current;
      if (!card || !img) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: MEDIA_QUERIES.desktop,
          reducedMotion: MEDIA_QUERIES.reducedMotion,
        },
        (context) => {
          const { isDesktop, reducedMotion } = context.conditions ?? {};
          if (!isDesktop || reducedMotion) return;

          const shift = MOTION_DISTANCE.parallaxPercent;
          gsap.fromTo(
            img,
            { yPercent: -shift, scale: 1.14 },
            {
              yPercent: shift,
              scale: 1.14,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        },
      );

      return () => mm.revert();
    },
    { scope: cardRef },
  );

  const handlePointerMove: React.PointerEventHandler<HTMLDivElement> = (e) => {
    const el = tiltRef.current;
    if (!el || e.pointerType !== "mouse") return;
    if (window.matchMedia(MEDIA_QUERIES.reducedMotion).matches) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rotateY = px * MAX_TILT_DEG * 2;
    const rotateX = -py * MAX_TILT_DEG * 2;

    el.style.transform = `perspective(900px) translateY(-4px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
  };

  const handlePointerLeave = () => {
    const el = tiltRef.current;
    if (!el) return;
    el.style.transform = "";
  };

  const openDetails = () => {
    setSelectedProject(data);
    setShowModal(true);
  };

  return (
    <li
      ref={cardRef}
      data-project-card
      data-cursor="project"
      className="flex w-full"
    >
      <Card
        ref={tiltRef}
        onClick={openDetails}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative flex flex-col justify-between w-full p-4 md:p-5 rounded-3xl border border-border cursor-pointer transition-[transform,border-color,box-shadow] duration-300 ease-out hover:border-primary/40 hover:shadow-xl hover:shadow-black/10 motion-reduce:transition-none"
      >
        <div>
          <data.tag />

          <div className="relative h-60 rounded-2xl overflow-hidden bg-background/50 border border-border/60">
            {data.image ? (
              <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover/card:scale-105 motion-reduce:transition-none">
                <img
                  ref={imageRef}
                  className="w-full h-full object-cover"
                  src={data.image}
                  alt={`${t("projects-a11y.imageAlt")} ${data.title}`}
                  loading="lazy"
                  decoding="async"
                  width={448}
                  height={288}
                />
              </div>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center w-full h-full bg-card">
                <SaveOff className="size-16 text-foreground/25" aria-hidden />
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-background/85 via-background/40 to-transparent pointer-events-none z-10" />

            <div className="absolute bottom-3 left-3 right-3 flex flex-row flex-wrap items-center gap-1.5 z-20">
              {data.technologies.map((technology, index) => (
                <span
                  key={index}
                  className="inline-flex items-center justify-center size-7 rounded-lg bg-background/85 backdrop-blur-xs border border-border/80 transition-transform duration-200 ease-out group-hover/card:-translate-y-0.5 motion-reduce:transition-none"
                  title={technology.name}
                >
                  <technology.icon
                    className="size-4 text-foreground"
                    variant="mono"
                    aria-hidden
                  />
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-y-4 w-full pt-4 px-1 text-center">
          <div>
            <h3 className="text-base font-semibold text-foreground">
              {data.title}
            </h3>
            <p className="text-xs text-foreground/70 tabular-nums mt-0.5">
              {data.createDate}
            </p>
          </div>

          <Button
            className="w-full"
            magnetic
            onClick={(event) => {
              event.stopPropagation();
              openDetails();
            }}
          >
            {t("projects.details")}
          </Button>
        </div>
      </Card>
    </li>
  );
};

export default ProjectCard;
