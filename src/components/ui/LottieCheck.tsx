import { useEffect, useRef } from "react";
import { Check } from "lucide-react";
import { usePrefersReducedMotion } from "@src/hooks/usePrefersReducedMotion";

interface LottieCheckProps {
  size?: number;
  className?: string;
}

const LottieCheck = ({ size = 20, className }: LottieCheckProps) => {
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    let animation: { destroy: () => void } | null = null;

    const load = async () => {
      const [{ default: lottie }, { CHECK_SUCCESS_LOTTIE }] = await Promise.all([
        import("lottie-web/build/player/lottie_light"),
        import("@src/assets/lottie/checkSuccess"),
      ]);

      if (cancelled || !containerRef.current) return;

      animation = lottie.loadAnimation({
        container: containerRef.current,
        renderer: "svg",
        loop: false,
        autoplay: true,
        animationData: CHECK_SUCCESS_LOTTIE,
      });
    };

    void load();

    return () => {
      cancelled = true;
      animation?.destroy();
    };
  }, [prefersReducedMotion]);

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
    <span
      ref={containerRef}
      aria-hidden="true"
      className={className}
      style={{
        display: "inline-flex",
        width: size,
        height: size,
        flexShrink: 0,
      }}
    />
  );
};

export default LottieCheck;
