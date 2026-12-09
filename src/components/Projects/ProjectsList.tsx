import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { gsap, ScrollTrigger, useGSAP, refreshScrollTrigger } from "@src/lib/gsap";
import { MEDIA_QUERIES } from "@src/constants/motion";
import { usePrefersReducedMotion } from "@src/hooks/usePrefersReducedMotion";
import { scrollToPosition } from "@src/utils/scrollToSection";
import { cn } from "@src/lib/utils";
import ProjectCard from "./ProjectCard";

import type { ProjectItem } from "@src/static/data/Projects.data";

interface Props {
  data: ProjectItem[];
  filterKey: string;
  setShowModal: (showModal: boolean) => void;
  setSelectedProject: (project: ProjectItem) => void;
}

const ProjectsList = ({
  data,
  filterKey,
  setShowModal,
  setSelectedProject,
}: Props) => {
  const { t } = useTranslation();
  const prefersReducedMotion = usePrefersReducedMotion();

  const stageWrapperRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isNearViewport, setIsNearViewport] = useState(false);

  const shouldPin = !prefersReducedMotion && data.length > 1;

  useEffect(() => {
    setActiveIndex(0);
  }, [filterKey]);

  useEffect(() => {
    if (!shouldPin || isNearViewport) return;
    const el = stageWrapperRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "900px 0px 900px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldPin, isNearViewport]);

  useGSAP(
    () => {
      const stage = stageWrapperRef.current;
      if (!stage || !shouldPin || !isNearViewport) {
        triggerRef.current = null;
        return;
      }

      const slides = Array.from(
        stage.querySelectorAll<HTMLElement>("[data-story-slide]"),
      );
      if (slides.length <= 1) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: MEDIA_QUERIES.desktop,
          reducedMotion: MEDIA_QUERIES.reducedMotion,
        },
        (context) => {
          const { isDesktop, reducedMotion } = context.conditions ?? {};
          if (reducedMotion) return;

          const totalSteps = slides.length - 1;
          const scrollPerStep = isDesktop ? 560 : 420;

          // Position slides cleanly inside the pinned stage
          gsap.set(slides[0], { autoAlpha: 1, yPercent: 0, scale: 1 });
          gsap.set(slides.slice(1), {
            autoAlpha: 0,
            yPercent: isDesktop ? 10 : 8,
            scale: 0.96,
          });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: stage,
              start: "center center",
              end: () => `+=${totalSteps * scrollPerStep}`,
              pin: true,
              pinSpacing: true,
              scrub: 0.65,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const nextIndex = Math.min(
                  totalSteps,
                  Math.max(0, Math.round(self.progress * totalSteps)),
                );
                setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
              },
            },
          });

          triggerRef.current = tl.scrollTrigger ?? null;

          if (progressBarRef.current) {
            tl.fromTo(
              progressBarRef.current,
              { scaleX: 0 },
              { scaleX: 1, ease: "none", duration: totalSteps },
              0,
            );
          }

          for (let i = 0; i < totalSteps; i++) {
            const currentSlide = slides[i];
            const nextSlide = slides[i + 1];
            const currentImg =
              currentSlide.querySelector<HTMLElement>("[data-story-img]");
            const nextImg =
              nextSlide.querySelector<HTMLElement>("[data-story-img]");

            // Outgoing slide recedes cleanly before incoming slide completes
            tl.to(
              currentSlide,
              {
                autoAlpha: 0,
                yPercent: isDesktop ? -8 : -6,
                scale: 0.95,
                duration: 0.44,
                ease: "power2.in",
              },
              i,
            );

            if (currentImg) {
              tl.to(
                currentImg,
                {
                  yPercent: -8,
                  duration: 0.44,
                  ease: "none",
                },
                i,
              );
            }

            // Incoming slide rises into focus cleanly before next step starts
            tl.to(
              nextSlide,
              {
                autoAlpha: 1,
                yPercent: 0,
                scale: 1,
                duration: 0.52,
                ease: "power3.out",
              },
              i + 0.36,
            );

            if (nextImg) {
              tl.fromTo(
                nextImg,
                { yPercent: 8, scale: 1.07 },
                {
                  yPercent: 0,
                  scale: 1,
                  duration: 0.58,
                  ease: "none",
                  immediateRender: false,
                },
                i + 0.32,
              );
            }
          }

          return () => {
            triggerRef.current = null;
          };
        },
      );

      refreshScrollTrigger(60);

      return () => {
        mm.revert();
        triggerRef.current = null;
      };
    },
    {
      scope: stageWrapperRef,
      dependencies: [filterKey, shouldPin, isNearViewport, data.length],
      revertOnUpdate: true,
    },
  );

  const jumpToChapter = useCallback(
    (index: number) => {
      const st = triggerRef.current;
      if (!st || data.length <= 1) return;
      const progress = index / (data.length - 1);
      const targetScroll = st.start + (st.end - st.start) * progress;
      scrollToPosition(targetScroll);
    },
    [data.length],
  );

  // Fallback for prefers-reduced-motion or single filtered item
  if (!shouldPin) {
    return (
      <ul className="flex flex-col gap-6 w-full">
        {data.map((item, index) => (
          <li key={item.id} className="w-full">
            <ProjectCard
              data={item}
              index={index}
              total={data.length}
              isActive
              isInteractive
              setShowModal={setShowModal}
              setSelectedProject={setSelectedProject}
            />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div ref={stageWrapperRef} className="flex flex-col gap-y-4 w-full py-2">
      {/* Storytelling chapter header & scrubbed progress rail */}
      <div className="flex flex-col gap-y-2.5 w-full">
        <div className="flex flex-row items-center justify-between gap-4 text-xs text-foreground/65">
          <span className="font-medium">
            {t("projects.story.scrollHint")}
          </span>

          <div
            className="flex flex-row items-center gap-0.5"
            role="tablist"
            aria-label={t("projects.story.goToProject")}
          >
            {data.map((project, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={project.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`${t("projects.story.goToProject")}: ${project.title}`}
                  onClick={() => jumpToChapter(idx)}
                  className="inline-flex items-center justify-center size-7 rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-2.5 rounded-full transition-[transform,background-color,opacity] duration-200 ease-out",
                      active
                        ? "scale-125 bg-primary opacity-100"
                        : "scale-100 bg-foreground/30 hover:bg-foreground/60",
                    )}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div
          aria-hidden="true"
          className="relative h-0.5 w-full rounded-full bg-border overflow-hidden"
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left scale-x-0 bg-primary will-change-transform"
          />
        </div>
      </div>

      {/* Pinned storytelling stage */}
      <div className="relative w-full h-136 sm:h-144 lg:h-116">
        <ul className="relative w-full h-full">
          {data.map((item, index) => {
            const isActive = index === activeIndex;
            return (
              <li
                key={item.id}
                data-story-slide
                aria-hidden={!isActive}
                inert={!isActive}
                className={cn(
                  "absolute inset-0 w-full h-full",
                  isActive ? "z-20" : "z-10",
                )}
              >
                <ProjectCard
                  data={item}
                  index={index}
                  total={data.length}
                  isActive={isActive}
                  isInteractive={isActive}
                  setShowModal={setShowModal}
                  setSelectedProject={setSelectedProject}
                />
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default ProjectsList;
