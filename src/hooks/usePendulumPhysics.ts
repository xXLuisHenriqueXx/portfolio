import {
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  type TextBounds,
  computeMinCoverageAngle,
  computeWireXAtY,
  measureUnionTextBounds,
} from "../utils/pendulumClipPath";

export const PENDULUM_CONFIG = {
  pivotXRatio: 0.5,
  pivotY: 0,
  wireLengthRatio: 0.74,
  minWireLength: 280,
  maxWireLength: 920,
  pendantArmRatio: 0.14,
  mass1: 3.4,
  mass2: 0.65,
  targetPeriodSec: 3.2,
  coverageMargin: 1.15,
  maxSafeAngle: 1.44,
  damping1: 0.08,
  damping2: 0.95,
  jointStiffness: 2.2,
  energyPumpGain: 4.8,
  energyBrakeGain: 2.6,
  maxOmega: 9.5,
  throwMultiplier: 1.15,
  fallbackCoverageAngle: 0.95,
  fixedDt: 1 / 120,
} as const;

export interface PendulumFrame {
  width: number;
  height: number;
  pivotX: number;
  pivotY: number;
  anchorX: number;
  anchorY: number;
  theta1: number;
  theta2: number;
  isCompact: boolean;
}

export interface CoverageVerificationResult {
  passed: boolean;
  oscillations: number;
  leftPeaks: number;
  rightPeaks: number;
  failedPeaks: number;
  minCoverageAngleDeg: number;
  avgPeriodSec: number;
}

interface SimState {
  theta1: number;
  omega1: number;
  theta2: number;
  omega2: number;
}

interface Geometry {
  width: number;
  height: number;
  pivotX: number;
  pivotY: number;
  l1: number;
  l2: number;
  omega0: number;
  g: number;
  minCoverageAngle: number;
  isCompact: boolean;
}

export type PendulumPeakSide = "left" | "right";

interface UsePendulumPhysicsOptions {
  containerRef: RefObject<HTMLElement | null>;
  textMeasureRefs: Array<RefObject<HTMLElement | null>>;
  onFrame: (frame: PendulumFrame) => void;
  onPeak?: (side: PendulumPeakSide) => void;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function buildGeometry(
  width: number,
  height: number,
  textBounds: TextBounds | null,
): Geometry {
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);
  const isCompact = safeW < 640;
  const pivotX = safeW * PENDULUM_CONFIG.pivotXRatio;
  const pivotY = PENDULUM_CONFIG.pivotY;

  const l1 = clamp(
    safeH * PENDULUM_CONFIG.wireLengthRatio,
    PENDULUM_CONFIG.minWireLength,
    PENDULUM_CONFIG.maxWireLength,
  );
  const l2 = l1 * PENDULUM_CONFIG.pendantArmRatio;

  const minCoverageAngle = textBounds
    ? computeMinCoverageAngle(
        pivotX,
        pivotY,
        textBounds,
        PENDULUM_CONFIG.coverageMargin,
        PENDULUM_CONFIG.maxSafeAngle - 0.04,
      )
    : PENDULUM_CONFIG.fallbackCoverageAngle;

  const a2 = minCoverageAngle * minCoverageAngle;
  const nonlinearPeriodFactor = 1 + a2 / 16 + (11 * a2 * a2) / 3072;
  const omega0 =
    ((2 * Math.PI) / PENDULUM_CONFIG.targetPeriodSec) * nonlinearPeriodFactor;
  const g = omega0 * omega0 * l1;

  return {
    width: safeW,
    height: safeH,
    pivotX,
    pivotY,
    l1,
    l2,
    omega0,
    g,
    minCoverageAngle,
    isCompact,
  };
}

function computeDerivatives(
  s: SimState,
  geom: Geometry,
  isDragging: boolean,
  dragTargetAngle: number,
): SimState {
  const { theta1, omega1, theta2, omega2 } = s;
  const { l1, l2, g, omega0, minCoverageAngle } = geom;
  const {
    mass1: m1,
    mass2: m2,
    damping1,
    damping2,
    jointStiffness,
    energyPumpGain,
    energyBrakeGain,
    maxSafeAngle,
  } = PENDULUM_CONFIG;

  const delta = theta1 - theta2;
  const sinDelta = Math.sin(delta);
  const cosDelta = Math.cos(delta);
  const denom = 2 * m1 + m2 - m2 * Math.cos(2 * delta);

  let alpha1: number;
  let alpha2: number;

  if (isDragging) {
    alpha1 = 440 * (dragTargetAngle - theta1) - 42 * omega1;
    const pivotAccelCoupling =
      (-l1 * (alpha1 * cosDelta - omega1 * omega1 * sinDelta)) / l2;
    alpha2 =
      (-g / l2) * Math.sin(theta2) +
      pivotAccelCoupling -
      damping2 * (omega2 - omega1) -
      damping2 * 0.4 * omega2 +
      jointStiffness * (theta1 - theta2);
  } else {
    const num1 =
      -g * (2 * m1 + m2) * Math.sin(theta1) -
      m2 * g * Math.sin(theta1 - 2 * theta2) -
      2 *
        sinDelta *
        m2 *
        (omega2 * omega2 * l2 + omega1 * omega1 * l1 * cosDelta);

    const num2 =
      2 *
      sinDelta *
      (omega1 * omega1 * l1 * (m1 + m2) +
        g * (m1 + m2) * Math.cos(theta1) +
        omega2 * omega2 * l2 * m2 * cosDelta);

    alpha1 = num1 / (l1 * denom) - damping1 * omega1;
    alpha2 =
      num2 / (l2 * denom) -
      damping2 * (omega2 - omega1) -
      damping2 * 0.35 * omega2 +
      jointStiffness * (theta1 - theta2);

    const targetFloorAngle = Math.min(
      minCoverageAngle * 1.04,
      maxSafeAngle - 0.03,
    );
    const targetCeilAngle = Math.min(minCoverageAngle * 1.24, maxSafeAngle);

    const eMin = omega0 * omega0 * (1 - Math.cos(targetFloorAngle));
    const eMax = omega0 * omega0 * (1 - Math.cos(targetCeilAngle));
    const energy =
      0.5 * omega1 * omega1 + omega0 * omega0 * (1 - Math.cos(theta1));

    if (energy < eMin) {
      const deficit = (eMin - energy) / Math.max(eMin, 0.05);
      if (Math.abs(omega1) > 0.08) {
        alpha1 +=
          energyPumpGain *
          deficit *
          Math.sign(omega1) *
          Math.max(Math.abs(omega1), 1.4);
      } else if (Math.abs(theta1) < targetFloorAngle * 0.94) {
        const kickDir = theta1 === 0 ? -1 : -Math.sign(theta1);
        alpha1 += energyPumpGain * 2.6 * kickDir;
      }
    } else if (energy > eMax) {
      const excess = (energy - eMax) / Math.max(eMax, 0.05);
      alpha1 -= energyBrakeGain * excess * omega1;
    }

    if (Math.abs(theta1) > maxSafeAngle) {
      const overshoot = Math.abs(theta1) - maxSafeAngle;
      alpha1 -= Math.sign(theta1) * overshoot * 55 + omega1 * 2.2;
    }
  }

  return {
    theta1: omega1,
    omega1: alpha1,
    theta2: omega2,
    omega2: alpha2,
  };
}

function stepRK4(
  s: SimState,
  dt: number,
  geom: Geometry,
  isDragging: boolean,
  dragTargetAngle: number,
): SimState {
  const k1 = computeDerivatives(s, geom, isDragging, dragTargetAngle);
  const k2 = computeDerivatives(
    {
      theta1: s.theta1 + 0.5 * dt * k1.theta1,
      omega1: s.omega1 + 0.5 * dt * k1.omega1,
      theta2: s.theta2 + 0.5 * dt * k1.theta2,
      omega2: s.omega2 + 0.5 * dt * k1.omega2,
    },
    geom,
    isDragging,
    dragTargetAngle,
  );
  const k3 = computeDerivatives(
    {
      theta1: s.theta1 + 0.5 * dt * k2.theta1,
      omega1: s.omega1 + 0.5 * dt * k2.omega1,
      theta2: s.theta2 + 0.5 * dt * k2.theta2,
      omega2: s.omega2 + 0.5 * dt * k2.omega2,
    },
    geom,
    isDragging,
    dragTargetAngle,
  );
  const k4 = computeDerivatives(
    {
      theta1: s.theta1 + dt * k3.theta1,
      omega1: s.omega1 + dt * k3.omega1,
      theta2: s.theta2 + dt * k3.theta2,
      omega2: s.omega2 + dt * k3.omega2,
    },
    geom,
    isDragging,
    dragTargetAngle,
  );

  const maxO = PENDULUM_CONFIG.maxOmega;

  return {
    theta1:
      s.theta1 +
      (dt / 6) * (k1.theta1 + 2 * k2.theta1 + 2 * k3.theta1 + k4.theta1),
    omega1: clamp(
      s.omega1 +
        (dt / 6) * (k1.omega1 + 2 * k2.omega1 + 2 * k3.omega1 + k4.omega1),
      -maxO,
      maxO,
    ),
    theta2:
      s.theta2 +
      (dt / 6) * (k1.theta2 + 2 * k2.theta2 + 2 * k3.theta2 + k4.theta2),
    omega2: clamp(
      s.omega2 +
        (dt / 6) * (k1.omega2 + 2 * k2.omega2 + 2 * k3.omega2 + k4.omega2),
      -maxO * 1.4,
      maxO * 1.4,
    ),
  };
}

export function verifyPendulumCoverage(
  width: number,
  height: number,
  textBounds: TextBounds,
  durationSec = 10,
): CoverageVerificationResult {
  const geom = buildGeometry(width, height, textBounds);
  const startAngle = Math.min(
    geom.minCoverageAngle * 1.04,
    PENDULUM_CONFIG.maxSafeAngle - 0.03,
  );

  let state: SimState = {
    theta1: startAngle,
    omega1: 0,
    theta2: startAngle,
    omega2: 0,
  };

  const dt = PENDULUM_CONFIG.fixedDt;
  const totalSteps = Math.round(durationSec / dt);

  let leftPeaks = 0;
  let rightPeaks = 0;
  let failedPeaks = 0;
  const peakTimes: number[] = [];

  for (let i = 0; i < totalSteps; i++) {
    const prevOmega = state.omega1;
    state = stepRK4(state, dt, geom, false, 0);

    if (prevOmega < 0 && state.omega1 >= 0) {
      leftPeaks++;
      peakTimes.push((i + 1) * dt);
      const xTop = computeWireXAtY(
        geom.pivotX,
        geom.pivotY,
        state.theta1,
        textBounds.top,
      );
      const xBottom = computeWireXAtY(
        geom.pivotX,
        geom.pivotY,
        state.theta1,
        textBounds.bottom,
      );
      if (xTop >= textBounds.left || xBottom >= textBounds.left) {
        failedPeaks++;
      }
    } else if (prevOmega > 0 && state.omega1 <= 0) {
      rightPeaks++;
      peakTimes.push((i + 1) * dt);
      const xTop = computeWireXAtY(
        geom.pivotX,
        geom.pivotY,
        state.theta1,
        textBounds.top,
      );
      const xBottom = computeWireXAtY(
        geom.pivotX,
        geom.pivotY,
        state.theta1,
        textBounds.bottom,
      );
      if (xTop <= textBounds.right || xBottom <= textBounds.right) {
        failedPeaks++;
      }
    }
  }

  let avgHalfPeriod = 0;
  if (peakTimes.length >= 2) {
    let sum = 0;
    for (let i = 1; i < peakTimes.length; i++) {
      sum += peakTimes[i] - peakTimes[i - 1];
    }
    avgHalfPeriod = sum / (peakTimes.length - 1);
  }

  const oscillations = Math.min(leftPeaks, rightPeaks);
  const passed = oscillations >= 3 && failedPeaks === 0;

  return {
    passed,
    oscillations,
    leftPeaks,
    rightPeaks,
    failedPeaks,
    minCoverageAngleDeg: Number(
      ((geom.minCoverageAngle * 180) / Math.PI).toFixed(1),
    ),
    avgPeriodSec: Number((avgHalfPeriod * 2).toFixed(2)),
  };
}

export function usePendulumPhysics({
  containerRef,
  textMeasureRefs,
  onFrame,
  onPeak,
}: UsePendulumPhysicsOptions) {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  const [isDragging, setIsDragging] = useState(false);

  const onFrameRef = useRef(onFrame);
  onFrameRef.current = onFrame;

  const onPeakRef = useRef(onPeak);
  onPeakRef.current = onPeak;

  const textMeasureRefsRef = useRef(textMeasureRefs);
  textMeasureRefsRef.current = textMeasureRefs;

  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const geomRef = useRef<Geometry>(buildGeometry(1280, 720, null));
  const textBoundsRef = useRef<TextBounds | null>(null);
  const lastPeakSideRef = useRef<PendulumPeakSide>("right");
  const simRef = useRef<SimState>({
    theta1: reducedMotion
      ? -PENDULUM_CONFIG.fallbackCoverageAngle
      : PENDULUM_CONFIG.fallbackCoverageAngle,
    omega1: 0,
    theta2: reducedMotion
      ? -PENDULUM_CONFIG.fallbackCoverageAngle
      : PENDULUM_CONFIG.fallbackCoverageAngle,
    omega2: 0,
  });

  const hasInitializedAngleRef = useRef(false);
  const hasLoggedDevCheckRef = useRef(false);

  const isDraggingRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);
  const dragTargetAngleRef = useRef<number>(
    PENDULUM_CONFIG.fallbackCoverageAngle,
  );
  const pointerVelocityRef = useRef(0);
  const lastPointerAngleRef = useRef<number>(
    PENDULUM_CONFIG.fallbackCoverageAngle,
  );
  const lastPointerTimeRef = useRef(0);

  const rafIdRef = useRef<number | null>(null);
  const lastTimestampRef = useRef<number | null>(null);
  const accumulatorRef = useRef(0);
  const isInViewRef = useRef(true);
  const isTabVisibleRef = useRef(
    typeof document === "undefined" ? true : !document.hidden,
  );

  const emitFrame = useCallback(() => {
    const geom = geomRef.current;
    const { theta1, theta2 } = simRef.current;
    const anchorX = geom.pivotX + geom.l1 * Math.sin(theta1);
    const anchorY = geom.pivotY + geom.l1 * Math.cos(theta1);

    onFrameRef.current({
      width: geom.width,
      height: geom.height,
      pivotX: geom.pivotX,
      pivotY: geom.pivotY,
      anchorX,
      anchorY,
      theta1,
      theta2,
      isCompact: geom.isCompact,
    });
  }, []);

  const stopLoop = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    lastTimestampRef.current = null;
  }, []);

  const startLoop = useCallback(() => {
    if (
      rafIdRef.current !== null ||
      reducedMotionRef.current ||
      !isInViewRef.current ||
      !isTabVisibleRef.current
    ) {
      return;
    }

    const tick = (now: number) => {
      if (
        reducedMotionRef.current ||
        !isInViewRef.current ||
        !isTabVisibleRef.current
      ) {
        stopLoop();
        return;
      }

      if (lastTimestampRef.current === null) {
        lastTimestampRef.current = now;
      }

      const frameDt = Math.min((now - lastTimestampRef.current) / 1000, 0.05);
      lastTimestampRef.current = now;
      accumulatorRef.current += frameDt;

      const fixedDt = PENDULUM_CONFIG.fixedDt;
      let steps = 0;
      let peakToEmit: PendulumPeakSide | null = null;

      while (accumulatorRef.current >= fixedDt && steps < 8) {
        const prevOmega = simRef.current.omega1;
        const nextState = stepRK4(
          simRef.current,
          fixedDt,
          geomRef.current,
          isDraggingRef.current,
          dragTargetAngleRef.current,
        );
        simRef.current = nextState;

        if (!isDraggingRef.current) {
          const geom = geomRef.current;
          const bounds = textBoundsRef.current;

          if (
            prevOmega < 0 &&
            nextState.omega1 >= 0 &&
            lastPeakSideRef.current !== "left"
          ) {
            const outsideLeft = bounds
              ? computeWireXAtY(
                  geom.pivotX,
                  geom.pivotY,
                  nextState.theta1,
                  bounds.top,
                ) < bounds.left &&
                computeWireXAtY(
                  geom.pivotX,
                  geom.pivotY,
                  nextState.theta1,
                  bounds.bottom,
                ) < bounds.left
              : nextState.theta1 <= -geom.minCoverageAngle * 0.85;

            if (outsideLeft) {
              lastPeakSideRef.current = "left";
              peakToEmit = "left";
            }
          } else if (
            prevOmega > 0 &&
            nextState.omega1 <= 0 &&
            lastPeakSideRef.current !== "right"
          ) {
            const outsideRight = bounds
              ? computeWireXAtY(
                  geom.pivotX,
                  geom.pivotY,
                  nextState.theta1,
                  bounds.top,
                ) > bounds.right &&
                computeWireXAtY(
                  geom.pivotX,
                  geom.pivotY,
                  nextState.theta1,
                  bounds.bottom,
                ) > bounds.right
              : nextState.theta1 >= geom.minCoverageAngle * 0.85;

            if (outsideRight) {
              lastPeakSideRef.current = "right";
              peakToEmit = "right";
            }
          }
        }

        accumulatorRef.current -= fixedDt;
        steps++;
      }

      emitFrame();
      if (peakToEmit) {
        onPeakRef.current?.(peakToEmit);
      }
      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);
  }, [emitFrame, stopLoop]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const handleChange = (event: MediaQueryListEvent) => {
      const reduced = event.matches;
      reducedMotionRef.current = reduced;
      setReducedMotion(reduced);

      const angle = Math.min(
        geomRef.current.minCoverageAngle * 1.04,
        PENDULUM_CONFIG.maxSafeAngle - 0.03,
      );

      if (reduced) {
        stopLoop();
        isDraggingRef.current = false;
        setIsDragging(false);
        simRef.current = {
          theta1: -angle,
          omega1: 0,
          theta2: -angle,
          omega2: 0,
        };
        emitFrame();
      } else {
        simRef.current = {
          theta1: angle,
          omega1: 0,
          theta2: angle,
          omega2: 0,
        };
        emitFrame();
        startLoop();
      }
    };

    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, [emitFrame, startLoop, stopLoop]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const measureAndUpdate = () => {
      const heroRect = container.getBoundingClientRect();
      if (heroRect.width <= 0 || heroRect.height <= 0) return;

      const measuredElements = textMeasureRefsRef.current.map(
        (ref) => ref.current,
      );
      const textBounds = measureUnionTextBounds(heroRect, measuredElements);
      textBoundsRef.current = textBounds;
      const nextGeom = buildGeometry(
        heroRect.width,
        heroRect.height,
        textBounds,
      );
      geomRef.current = nextGeom;

      const startAngle = Math.min(
        nextGeom.minCoverageAngle * 1.04,
        PENDULUM_CONFIG.maxSafeAngle - 0.03,
      );

      if (!hasInitializedAngleRef.current) {
        hasInitializedAngleRef.current = true;
        const initialTheta = reducedMotionRef.current
          ? -startAngle
          : startAngle;
        simRef.current = {
          theta1: initialTheta,
          omega1: 0,
          theta2: initialTheta,
          omega2: 0,
        };
      } else if (reducedMotionRef.current) {
        simRef.current = {
          theta1: -startAngle,
          omega1: 0,
          theta2: -startAngle,
          omega2: 0,
        };
      }

      emitFrame();

      if (import.meta.env.DEV && textBounds && !hasLoggedDevCheckRef.current) {
        hasLoggedDevCheckRef.current = true;
        const report = verifyPendulumCoverage(
          heroRect.width,
          heroRect.height,
          textBounds,
          10,
        );
        if (report.passed) {
          console.info(
            `[PendulumWipeHero] Coverage test PASSED (10s): ${report.oscillations} full swings, period ~${report.avgPeriodSec}s, minAngle=${report.minCoverageAngleDeg}deg, failedPeaks=0`,
          );
        } else {
          console.warn("[PendulumWipeHero] Coverage test FAILED:", report);
        }
      }
    };

    const initRaf = requestAnimationFrame(() => {
      measureAndUpdate();
      if (!reducedMotionRef.current) {
        startLoop();
      }
    });

    const resizeObserver = new ResizeObserver(measureAndUpdate);
    resizeObserver.observe(container);
    for (const ref of textMeasureRefsRef.current) {
      if (ref.current) resizeObserver.observe(ref.current);
    }

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInViewRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.01 },
    );
    intersectionObserver.observe(container);

    const handleVisibilityChange = () => {
      isTabVisibleRef.current = !document.hidden;
      if (isTabVisibleRef.current) {
        startLoop();
      } else {
        stopLoop();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      cancelAnimationFrame(initRaf);
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [containerRef, emitFrame, startLoop, stopLoop]);

  const pointerToAngle = useCallback(
    (clientX: number, clientY: number): number => {
      const container = containerRef.current;
      if (!container) return simRef.current.theta1;
      const rect = container.getBoundingClientRect();
      const geom = geomRef.current;
      const dx = clientX - rect.left - geom.pivotX;
      const dy = Math.max(32, clientY - rect.top - geom.pivotY);
      return clamp(
        Math.atan2(dx, dy),
        -PENDULUM_CONFIG.maxSafeAngle,
        PENDULUM_CONFIG.maxSafeAngle,
      );
    },
    [containerRef],
  );

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<Element>) => {
      if (reducedMotionRef.current) return;
      if (event.button !== 0 && event.pointerType === "mouse") return;

      event.preventDefault();
      event.stopPropagation();

      if (
        "setPointerCapture" in event.currentTarget &&
        typeof event.currentTarget.setPointerCapture === "function"
      ) {
        event.currentTarget.setPointerCapture(event.pointerId);
      }

      const angle = pointerToAngle(event.clientX, event.clientY);
      isDraggingRef.current = true;
      activePointerIdRef.current = event.pointerId;
      dragTargetAngleRef.current = angle;
      lastPointerAngleRef.current = angle;
      lastPointerTimeRef.current = performance.now();
      pointerVelocityRef.current = 0;

      setIsDragging(true);
      startLoop();
    },
    [pointerToAngle, startLoop],
  );

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<Element>) => {
      if (
        !isDraggingRef.current ||
        activePointerIdRef.current !== event.pointerId
      ) {
        return;
      }

      const now = performance.now();
      const angle = pointerToAngle(event.clientX, event.clientY);
      const dtSec = Math.max((now - lastPointerTimeRef.current) / 1000, 0.004);
      const instantVelocity = (angle - lastPointerAngleRef.current) / dtSec;

      pointerVelocityRef.current =
        pointerVelocityRef.current * 0.45 + instantVelocity * 0.55;

      dragTargetAngleRef.current = angle;
      lastPointerAngleRef.current = angle;
      lastPointerTimeRef.current = now;
    },
    [pointerToAngle],
  );

  const releaseDrag = useCallback((event: ReactPointerEvent<Element>) => {
    if (
      !isDraggingRef.current ||
      activePointerIdRef.current !== event.pointerId
    ) {
      return;
    }

    if (
      "releasePointerCapture" in event.currentTarget &&
      typeof event.currentTarget.releasePointerCapture === "function"
    ) {
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {}
    }

    const idleBeforeReleaseMs = performance.now() - lastPointerTimeRef.current;
    const freshness = idleBeforeReleaseMs > 80 ? 0.15 : 1;

    const blendedVelocity =
      (pointerVelocityRef.current * 0.7 + simRef.current.omega1 * 0.3) *
      PENDULUM_CONFIG.throwMultiplier *
      freshness;

    simRef.current.omega1 = clamp(
      blendedVelocity,
      -PENDULUM_CONFIG.maxOmega,
      PENDULUM_CONFIG.maxOmega,
    );

    isDraggingRef.current = false;
    activePointerIdRef.current = null;
    setIsDragging(false);
  }, []);

  return {
    reducedMotion,
    isDragging,
    pendantHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: releaseDrag,
      onPointerCancel: releaseDrag,
    },
  };
}
