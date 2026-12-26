import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTranslation } from "react-i18next";
import { ArrowUpRight, Globe, ImageOff, X } from "lucide-react";
import { Github } from "@thesvg/react";

import { Button, buttonVariants } from "@src/components/ui/Button";
import ScaleIn from "@src/components/ui/animations/ScaleIn";
import { Card } from "@src/components/ui/Card";
import { MOTION_DURATION, MOTION_EASE } from "@src/constants/motion";
import { cn } from "@src/lib/utils";
import { trackEvent } from "@src/utils/analytics";
import { scrollToSection } from "@src/utils/scrollToSection";

import type { ProjectItem } from "@src/static/data/Projects.data";
import useDismiss from "@src/hooks/useDismiss";

interface Props {
  open: boolean;
  onClose: () => void;
  data?: ProjectItem;
}

const Modal = ({ open, onClose, data }: Props) => {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const skipRestoreFocusRef = useRef(false);

  useDismiss({ ref: dialogRef, enabled: open, onDismiss: onClose });

  useEffect(() => {
    if (!open) return;

    skipRestoreFocusRef.current = false;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    return () => {
      cancelAnimationFrame(focusTimer);
      document.body.style.overflow = prevOverflow;
      if (!skipRestoreFocusRef.current) {
        previousFocusRef.current?.focus();
      }
    };
  }, [open]);

  const handleRequestSimilarProject = () => {
    if (data) {
      trackEvent("project_quote_click", {
        project: data.title,
        location: "modal",
      });
    }
    skipRestoreFocusRef.current = true;
    onClose();
    requestAnimationFrame(() => {
      scrollToSection("contact");
    });
  };

  return (
    <AnimatePresence>
      {open && data && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: shouldReduceMotion
              ? MOTION_DURATION.instant
              : MOTION_DURATION.fast,
            ease: MOTION_EASE.enterCurve,
          }}
          className="fixed inset-0 z-50 flex items-center justify-center w-full min-h-dvh p-4 sm:p-6 bg-black/75 backdrop-blur-sm outline-hidden"
        >
          <ScaleIn
            ref={dialogRef}
            className="relative z-60 flex flex-col gap-y-5 w-full max-w-xl max-h-[90dvh] overflow-y-auto p-5 sm:p-6 bg-card rounded-3xl border border-border shadow-2xl"
          >
            <Button
              ref={closeButtonRef}
              variant="outline"
              size="icon"
              onClick={onClose}
              aria-label={t("projects.buttons.close")}
              className="absolute top-4 right-4 z-20 size-10 bg-background/85 backdrop-blur-xs"
            >
              <X className="size-4" aria-hidden />
            </Button>

            <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-background/40 shrink-0">
              {data.image ? (
                <img
                  className="w-full h-full object-cover"
                  src={data.image}
                  alt={t(data.imageAlt)}
                  loading="lazy"
                  decoding="async"
                  width={640}
                  height={360}
                />
              ) : (
                <div className="flex items-center justify-center w-full h-full bg-primary/30">
                  <ImageOff className="size-24 text-foreground/70" aria-hidden />
                </div>
              )}
            </div>

            <div className="flex flex-col items-center gap-y-1.5 text-center">
              <h2
                id="project-modal-title"
                className="text-xl font-bold tracking-tight"
              >
                {data.title}
              </h2>
              <div className="w-16 h-1 bg-primary rounded-full" aria-hidden />
            </div>

            <ul className="flex flex-row flex-wrap justify-center gap-1.5">
              {data.technologies.map((technology, index) => (
                <li key={index}>
                  <Card className="flex flex-row items-center gap-x-2 px-3 py-1.5 md:p-2 border border-border rounded-xl">
                    <technology.icon
                      className="size-4 text-primary"
                      variant="mono"
                      aria-hidden
                    />
                    <p className="text-xs font-medium">{technology.name}</p>
                  </Card>
                </li>
              ))}
            </ul>

            <ul className="flex flex-col gap-y-2">
              {data.description.map((description, index) => (
                <li key={index}>
                  <p className="text-sm leading-relaxed text-foreground/85 indent-6">
                    {t(description)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {data.code ? (
                <a
                  href={data.code}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("project_code_click", {
                      project: data.title,
                      location: "modal",
                    })
                  }
                  aria-label={`${t("projects-a11y.goToSourceCode")} - ${data.title}`}
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "w-full",
                  )}
                >
                  <Github variant="mono" aria-hidden />
                  {t("projects.buttons.code")}
                </a>
              ) : (
                <Button className="w-full" variant="outline" disabled>
                  <Github variant="mono" aria-hidden />
                  {t("projects.buttons.code")}
                </Button>
              )}

              {data.demo ? (
                <a
                  href={data.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("project_demo_click", {
                      project: data.title,
                      location: "modal",
                    })
                  }
                  aria-label={`${t("projects-a11y.goToDemo")} - ${data.title}`}
                  className={cn(buttonVariants({ variant: "default" }), "w-full")}
                >
                  <Globe aria-hidden />
                  {t("projects.buttons.demo")}
                </a>
              ) : (
                <Button
                  type="button"
                  className="w-full"
                  onClick={handleRequestSimilarProject}
                >
                  {t("projects.buttons.similarProject")}
                  <ArrowUpRight className="size-4" aria-hidden />
                </Button>
              )}

              <Button
                className="w-full sm:col-span-2"
                variant="outline"
                onClick={onClose}
              >
                {t("projects.buttons.close")}
              </Button>
            </div>
          </ScaleIn>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Modal;
