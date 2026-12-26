import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useTranslation } from "react-i18next";

import { gsap, ScrollTrigger, refreshScrollTrigger } from "@src/lib/gsap";
import { MEDIA_QUERIES } from "@src/constants/motion";
import { usePrefersReducedMotion } from "@src/hooks/usePrefersReducedMotion";
import { scrollToPosition } from "@src/utils/scrollToSection";
import { cn } from "@src/lib/utils";
import ProjectCard from "./ProjectCard";

import type { ProjectItem } from "@src/static/data/Projects.data";

interface Props {
  header: ReactNode;
  filterBar: ReactNode;
  data: ProjectItem[];
  filterKey: string;
  setShowModal: (showModal: boolean) => void;
  setSelectedProject: (project: ProjectItem) => void;
}

interface StageProps {
  header: ReactNode;
  filterBar: ReactNode;
  data: ProjectItem[];
  setShowModal: (showModal: boolean) => void;
  setSelectedProject: (project: ProjectItem) => void;
}

interface PinnedStageProps extends StageProps {
  filterKey: string;
}

const StaticProjectsStage = ({
  header,
  filterBar,
  data,
  setShowModal,
  setSelectedProject,
}: StageProps) => {
  useEffect(() => {
    refreshScrollTrigger(60);
  }, [data.length]);

  return (
    <div className="relative flex flex-col justify-center gap-y-6 w-full max-w-6xl mx-auto py-24 px-4 sm:px-6">
      {header}
      {filterBar}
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
    </div>
  );
};

const PinnedProjectsStage = ({
  header,
  filterBar,
  data,
  filterKey,
  setShowModal,
  setSelectedProject,
}: PinnedStageProps) => {
  const { t } = useTranslation();

  const pinContainerRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const safeActiveIndex = Math.min(activeIndex, Math.max(0, data.length - 1));

  useEffect(() => {
    setActiveIndex(0);
  }, [filterKey]);

  useLayoutEffect(() => {
    const pinContainer = pinContainerRef.current;
    if (!pinContainer) {
      triggerRef.current = null;
      return;
    }

    const slides = Array.from(
      pinContainer.querySelectorAll<HTMLElement>("[data-story-slide]"),
    );
    if (slides.length <= 1) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: MEDIA_QUERIES.desktop,
        isMobile: MEDIA_QUERIES.mobile,
        reducedMotion: MEDIA_QUERIES.reducedMotion,
      },
      (context) => {
        const { isDesktop, reducedMotion } = context.conditions ?? {};
        if (reducedMotion) return;

        const totalSteps = slides.length - 1;
        const scrollPerStep = isDesktop ? 620 : 480;

        gsap.set(slides[0], { autoAlpha: 1, yPercent: 0, scale: 1 });
        gsap.set(slides.slice(1), {
          autoAlpha: 0,
          yPercent: isDesktop ? 10 : 8,
          scale: 0.96,
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pinContainer,
            start: "top top",
            end: () => `+=${totalSteps * scrollPerStep}`,
            pin: true,
            pinSpacing: true,
            scrub: 0.55,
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
      pinContainerRef,
    );

    refreshScrollTrigger(80);

    return () => {
      mm.revert();
      triggerRef.current = null;
    };
  }, [filterKey, data.length]);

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

  return (
    /* Outer React-owned div isolates GSAP pin-spacer DOM mutations cleanly */
    <div className="w-full">
      <div
        ref={pinContainerRef}
        className="relative flex flex-col justify-center gap-y-3 sm:gap-y-5 w-full max-w-6xl mx-auto min-h-svh pt-20 pb-8 px-4 sm:px-6"
      >
        {header}
        {filterBar}

        <div className="flex flex-col gap-y-3 w-full">
          {/* Storytelling chapter bar & scrubbed progress rail */}
          <div className="flex flex-col gap-y-2 w-full">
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
                  const active = idx === safeActiveIndex;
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

          {/* Pinned storytelling card stage */}
          <div className="relative w-full h-[clamp(370px,54svh,470px)]">
            <ul className="relative w-full h-full">
              {data.map((item, index) => {
                const isActive = index === safeActiveIndex;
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
      </div>
    </div>
  );
};

const ProjectsList = ({
  header,
  filterBar,
  data,
  filterKey,
  setShowModal,
  setSelectedProject,
}: Props) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const shouldPin = !prefersReducedMotion && data.length > 1;

  if (!shouldPin) {
    return (
      <StaticProjectsStage
        key="static"
        header={header}
        filterBar={filterBar}
        data={data}
        setShowModal={setShowModal}
        setSelectedProject={setSelectedProject}
      />
    );
  }

  return (
    <PinnedProjectsStage
      key="pinned"
      header={header}
      filterBar={filterBar}
      data={data}
      filterKey={filterKey}
      setShowModal={setShowModal}
      setSelectedProject={setSelectedProject}
    />
  );
};

export default ProjectsList;
