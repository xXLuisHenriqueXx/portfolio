import React, { useRef } from "react";
import { cn } from "@src/lib/utils";
import { MEDIA_QUERIES } from "@src/constants/motion";

interface SpotlightCardProps extends React.PropsWithChildren {
  className?: string;
  spotlightColor?: string;
}

const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = "",
  spotlightColor = "color-mix(in srgb, var(--primary) 16%, transparent)",
}) => {
  const divRef = useRef<HTMLDivElement | null>(null);

  const handlePointerMove: React.PointerEventHandler<HTMLDivElement> = (e) => {
    const el = divRef.current;
    if (!el || e.pointerType !== "mouse") return;
    if (window.matchMedia(MEDIA_QUERIES.reducedMotion).matches) return;

    const rect = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
  };

  const handlePointerEnter: React.PointerEventHandler<HTMLDivElement> = (e) => {
    const el = divRef.current;
    if (!el || e.pointerType !== "mouse") return;
    el.style.setProperty("--spot-opacity", "1");
  };

  const handlePointerLeave = () => {
    const el = divRef.current;
    if (!el) return;
    el.style.setProperty("--spot-opacity", "0");
  };

  return (
    <div
      ref={divRef}
      className={cn(
        "relative bg-card border border-border rounded-3xl overflow-hidden transition-[transform,border-color] duration-200 ease-out hover:border-primary/40 motion-reduce:transition-none",
        className,
      )}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      style={
        {
          "--spot-x": "50%",
          "--spot-y": "50%",
          "--spot-opacity": "0",
        } as React.CSSProperties
      }
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 ease-out motion-reduce:hidden"
        style={{
          opacity: "var(--spot-opacity)",
          background: `radial-gradient(220px circle at var(--spot-x) var(--spot-y), ${spotlightColor}, transparent 75%)`,
        }}
      />
      {children}
    </div>
  );
};

export default SpotlightCard;
