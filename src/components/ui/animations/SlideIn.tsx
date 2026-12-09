import type { PropsWithChildren } from "react";
import {
  motion,
  useReducedMotion,
  type DOMMotionComponents,
} from "motion/react";
import {
  MOTION_DISTANCE,
  MOTION_DURATION,
  MOTION_EASE,
} from "@src/constants/motion";

type MotionTags = keyof DOMMotionComponents;

interface Props extends PropsWithChildren {
  as?: MotionTags;
  delay?: number;
  direction?: "left" | "right";
  className?: string;
  id?: string;
  "aria-label"?: string;
}

const SlideIn = ({
  as = "div",
  delay = 0,
  direction = "left",
  children,
  ...props
}: Props) => {
  const Component = motion[as] as typeof motion.div;
  const shouldReduceMotion = useReducedMotion();

  const x =
    direction === "left" ? -MOTION_DISTANCE.slideX : MOTION_DISTANCE.slideX;

  return (
    <Component
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x, y: -4 }}
      animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, x: 0, y: 0 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x, y: -4 }}
      transition={
        shouldReduceMotion
          ? { duration: MOTION_DURATION.instant }
          : {
              duration: MOTION_DURATION.fast,
              ease: MOTION_EASE.enterCurve,
              delay,
            }
      }
      {...props}
    >
      {children}
    </Component>
  );
};

export default SlideIn;
