import { Check } from "lucide-react";
import { usePrefersReducedMotion } from "@src/hooks/usePrefersReducedMotion";

interface LottieCheckProps {
  size?: number;
  className?: string;
}

/**
 * Lightweight SVG replacement for the previous lottie-web check animation.
 * Preserves the exact 64x64 ring + checkmark geometry and timing without
 * loading the ~169 KB lottie_light runtime.
 */
const LottieCheck = ({ size = 20, className }: LottieCheckProps) => {
  const prefersReducedMotion = usePrefersReducedMotion();

  if (prefersReducedMotion) {
    return (
      <Check
        aria-hidden="true"
        className={className}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={className}
      style={{
        display: "inline-flex",
        width: size,
        height: size,
        flexShrink: 0,
      }}
    >
      <circle
        cx="32"
        cy="32"
        r="26"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeDasharray="164"
        strokeDashoffset="164"
        transform="rotate(-90 32 32)"
        className="animate-check-ring"
      />
      <path
        d="M20 33L28.5 41.5L44.5 24.5"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="40"
        strokeDashoffset="40"
        className="animate-check-mark"
      />
    </svg>
  );
};

export default LottieCheck;
