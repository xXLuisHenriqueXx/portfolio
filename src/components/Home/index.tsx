import { useCallback, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@src/lib/utils";
import HeroPhrase from "./HeroPhrase";
import PendulumPendant from "./PendulumPendant";
import { HERO_PHRASES } from "./heroPhrases";
import {
  computeInitialPercentClipPath,
  computePendulumClipPath,
} from "../../utils/pendulumClipPath";
import {
  PENDULUM_CONFIG,
  type PendulumFrame,
  type PendulumPeakSide,
  usePendulumPhysics,
} from "../../hooks/usePendulumPhysics";

const RAD_TO_DEG = 180 / Math.PI;
const HIDDEN_CLIP_PATH = "polygon(0 0, 0 0, 0 0)";

const Home = () => {
  const { t } = useTranslation();

  const [questionIndex, setQuestionIndex] = useState(0);
  const [answerIndex, setAnswerIndex] = useState(0);
  const questionIndexRef = useRef(0);
  const answerIndexRef = useRef(0);

  const pergunta = t(HERO_PHRASES[questionIndex].pergunta);
  const resposta = t(HERO_PHRASES[answerIndex].resposta);
  const srPergunta = t(HERO_PHRASES[answerIndex].pergunta);

  const containerRef = useRef<HTMLElement | null>(null);
  const clippedLayerRef = useRef<HTMLDivElement | null>(null);
  const answerTextRef = useRef<HTMLElement | null>(null);
  const questionTextRef = useRef<HTMLElement | null>(null);

  const wireBackingRef = useRef<SVGLineElement | null>(null);
  const wireCoreRef = useRef<SVGLineElement | null>(null);
  const pivotStudRef = useRef<SVGCircleElement | null>(null);
  const pendantGroupRef = useRef<SVGGElement | null>(null);

  const [isCtaFocused, setIsCtaFocused] = useState(false);
  const [hoveredAction, setHoveredAction] = useState<string | null>(null);
  const [focusedAction, setFocusedAction] = useState<string | null>(null);

  const textMeasureRefs = useMemo(() => [answerTextRef, questionTextRef], []);

  const reducedMotionOnLoad =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reducedMotionRef = useRef(reducedMotionOnLoad);

  const handleFrame = useCallback((frame: PendulumFrame) => {
    const clippedLayer = clippedLayerRef.current;
    if (clippedLayer) {
      clippedLayer.style.clipPath = reducedMotionRef.current
        ? HIDDEN_CLIP_PATH
        : computePendulumClipPath(
            frame.width,
            frame.height,
            frame.pivotX,
            frame.pivotY,
            frame.theta1,
            "left",
            "px",
          );
    }

    const px = frame.pivotX.toFixed(2);
    const py = frame.pivotY.toFixed(2);
    const ax = frame.anchorX.toFixed(2);
    const ay = frame.anchorY.toFixed(2);

    const wireBacking = wireBackingRef.current;
    if (wireBacking) {
      wireBacking.setAttribute("x1", px);
      wireBacking.setAttribute("y1", py);
      wireBacking.setAttribute("x2", ax);
      wireBacking.setAttribute("y2", ay);
    }

    const wireCore = wireCoreRef.current;
    if (wireCore) {
      wireCore.setAttribute("x1", px);
      wireCore.setAttribute("y1", py);
      wireCore.setAttribute("x2", ax);
      wireCore.setAttribute("y2", ay);
    }

    const pivotStud = pivotStudRef.current;
    if (pivotStud) {
      pivotStud.setAttribute("cx", px);
      pivotStud.setAttribute("cy", (frame.pivotY + 3).toFixed(2));
    }

    const pendantGroup = pendantGroupRef.current;
    if (pendantGroup) {
      const deg = (-frame.theta2 * RAD_TO_DEG).toFixed(2);
      const scale = frame.isCompact ? "0.82" : "1";
      pendantGroup.setAttribute(
        "transform",
        `translate(${ax} ${ay}) rotate(${deg}) scale(${scale})`,
      );
    }
  }, []);

  const handlePeak = useCallback((side: PendulumPeakSide) => {
    if (HERO_PHRASES.length <= 1) return;

    if (side === "left") {
      const next = (answerIndexRef.current + 1) % HERO_PHRASES.length;
      questionIndexRef.current = next;
      setQuestionIndex(next);
    } else {
      const synced = questionIndexRef.current;
      answerIndexRef.current = synced;
      setAnswerIndex(synced);
    }
  }, []);

  const { reducedMotion, isDragging, pendantHandlers } = usePendulumPhysics({
    containerRef,
    textMeasureRefs,
    onFrame: handleFrame,
    onPeak: handlePeak,
  });

  reducedMotionRef.current = reducedMotion;

  const initialClipPath = useMemo(
    () =>
      reducedMotion
        ? HIDDEN_CLIP_PATH
        : computeInitialPercentClipPath(
            PENDULUM_CONFIG.fallbackCoverageAngle,
            PENDULUM_CONFIG.pivotXRatio,
            "left",
          ),
    [reducedMotion],
  );

  return (
    <section
      id="home"
      ref={containerRef}
      aria-label={t("home-a11y.section")}
      className={cn(
        "relative min-h-svh w-full overflow-hidden",
        isDragging && "cursor-grabbing select-none",
      )}
    >
      <div className="relative z-0">
        <HeroPhrase
          variant="answer"
          text={resposta}
          srContext={srPergunta}
          interactive
          reducedMotion={reducedMotion}
          textRef={answerTextRef}
          onCtaFocusChange={setIsCtaFocused}
          hoveredAction={hoveredAction}
          focusedAction={focusedAction}
          onHoverAction={setHoveredAction}
          onFocusAction={setFocusedAction}
        />
      </div>

      <div
        ref={clippedLayerRef}
        aria-hidden="true"
        inert
        className="pointer-events-none absolute inset-0 z-10 select-none will-change-[clip-path]"
        style={{ clipPath: initialClipPath }}
      >
        <HeroPhrase
          variant="question"
          text={pergunta}
          interactive={false}
          reducedMotion={reducedMotion}
          textRef={questionTextRef}
          isCtaFocused={isCtaFocused}
          hoveredAction={hoveredAction}
          focusedAction={focusedAction}
        />
      </div>

      <PendulumPendant
        wireBackingRef={wireBackingRef}
        wireCoreRef={wireCoreRef}
        pivotStudRef={pivotStudRef}
        pendantGroupRef={pendantGroupRef}
        isDragging={isDragging}
        reducedMotion={reducedMotion}
        pendantHandlers={pendantHandlers}
      />
    </section>
  );
};

export default Home;
