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

          <div className="relative h-60 rounded-2xl overflow-hidden bg-background/40">
            <div className="absolute inset-0 bg-primary/45 transition-opacity duration-300 ease-out group-hover/card:opacity-30 z-9 motion-reduce:transition-none" />

            <div className="absolute inset-0 flex flex-row items-center justify-center gap-x-2.5 z-10 transition-transform duration-300 ease-out group-hover/card:scale-105 motion-reduce:transition-none">
              {data.technologies.map((technology, index) => (
                <technology.icon
                  key={index}
                  className="size-7 text-foreground drop-shadow-xs"
                  variant="mono"
                  aria-hidden
                />
              ))}
            </div>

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
              <div className="absolute inset-0 flex items-center justify-center w-full h-full bg-primary/35">
                <SaveOff className="size-24 text-foreground/70" aria-hidden />
              </div>
            )}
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
