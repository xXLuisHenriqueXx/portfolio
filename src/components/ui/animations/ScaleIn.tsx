import type { PropsWithChildren, Ref } from "react";
import {
  motion,
  useReducedMotion,
  type DOMMotionComponents,
} from "motion/react";
import { MOTION_DURATION, MOTION_EASE } from "@src/constants/motion";

type MotionTags = keyof DOMMotionComponents;

interface Props extends PropsWithChildren {
  as?: MotionTags;
  delay?: number;
  className?: string;
  ref?: Ref<HTMLElement>;
}

const ScaleIn = ({
  as = "div",
  delay = 0,
  children,
  ref,
  ...props
}: Props) => {
  const Component = motion[as] as typeof motion.div;
  const shouldReduceMotion = useReducedMotion();

  return (
    <Component
      ref={ref as Ref<HTMLDivElement>}
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 8 }}
      animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 6 }}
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

export default ScaleIn;
