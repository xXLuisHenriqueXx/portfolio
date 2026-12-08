import type { PointerEventHandler, RefObject } from "react";

interface PendulumPendantProps {
  wireBackingRef: RefObject<SVGLineElement | null>;
  wireCoreRef: RefObject<SVGLineElement | null>;
  pivotStudRef: RefObject<SVGCircleElement | null>;
  pendantGroupRef: RefObject<SVGGElement | null>;
  isDragging: boolean;
  reducedMotion: boolean;
  pendantHandlers: {
    onPointerDown: PointerEventHandler<Element>;
    onPointerMove: PointerEventHandler<Element>;
    onPointerUp: PointerEventHandler<Element>;
    onPointerCancel: PointerEventHandler<Element>;
  };
}

const PendulumPendant = ({
  wireBackingRef,
  wireCoreRef,
  pivotStudRef,
  pendantGroupRef,
  isDragging,
  reducedMotion,
  pendantHandlers,
}: PendulumPendantProps) => {
  const canGrab = !reducedMotion;

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 size-full overflow-visible"
    >
      <defs>
        <linearGradient
          id="pendulum-wire-core"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop offset="0%" stopColor="var(--foreground)" stopOpacity="0.95" />
          <stop offset="45%" stopColor="var(--primary)" stopOpacity="1" />
          <stop offset="100%" stopColor="var(--foreground)" stopOpacity="0.9" />
        </linearGradient>

        <linearGradient
          id="pendulum-body-surface"
          x1="15%"
          y1="0%"
          x2="85%"
          y2="100%"
        >
          <stop offset="0%" stopColor="var(--card)" stopOpacity="1" />
          <stop
            offset="48%"
            stopColor="var(--primary-foreground)"
            stopOpacity="0.96"
          />
          <stop offset="100%" stopColor="var(--card)" stopOpacity="1" />
        </linearGradient>

        <linearGradient
          id="pendulum-rim-sheen"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop offset="0%" stopColor="var(--foreground)" stopOpacity="0.85" />
          <stop offset="50%" stopColor="var(--primary)" stopOpacity="0.95" />
          <stop
            offset="100%"
            stopColor="var(--foreground)"
            stopOpacity="0.65"
          />
        </linearGradient>

        <linearGradient
          id="pendulum-specular"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="80%"
        >
          <stop offset="0%" stopColor="var(--foreground)" stopOpacity="0.22" />
          <stop offset="48%" stopColor="var(--foreground)" stopOpacity="0" />
          <stop
            offset="100%"
            stopColor="var(--primary-foreground)"
            stopOpacity="0.25"
          />
        </linearGradient>

        <filter
          id="pendulum-shadow"
          x="-45%"
          y="-25%"
          width="190%"
          height="175%"
        >
          <feDropShadow
            dx="0"
            dy="8"
            stdDeviation="6"
            floodColor="var(--primary-foreground)"
            floodOpacity="0.34"
          />
        </filter>
      </defs>

      {/* Traço de contraste escuro para visibilidade sobre o fundo primary e claro */}
      <line
        ref={wireBackingRef}
        x1="50%"
        y1="0"
        x2="50%"
        y2="84%"
        stroke="var(--primary-foreground)"
        strokeOpacity="0.72"
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      {/* Núcleo luminoso do fio com brilho no tom do tema */}
      <line
        ref={wireCoreRef}
        x1="50%"
        y1="0"
        x2="50%"
        y2="84%"
        stroke="url(#pendulum-wire-core)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Pino de ancoragem no topo */}
      <circle
        ref={pivotStudRef}
        cx="50%"
        cy="3"
        r="4"
        fill="var(--primary)"
        stroke="var(--primary-foreground)"
        strokeWidth="1.5"
      />

      {/* Pingente circular com o logo LH (massa secundária que atrasa e ultrapassa o fio) */}
      <g
        ref={pendantGroupRef}
        transform="translate(-200 -200)"
        filter="url(#pendulum-shadow)"
      >
        {/* Argola superior presa à ponta do fio (0, 0) */}
        <path
          d="M -3.5 0 C -3.5 -3.5 3.5 -3.5 3.5 0 L 2.8 11 C 2.8 13.5 -2.8 13.5 -2.8 11 Z"
          fill="none"
          stroke="var(--primary-foreground)"
          strokeWidth="3.8"
          strokeLinejoin="round"
        />
        <path
          d="M -3.5 0 C -3.5 -3.5 3.5 -3.5 3.5 0 L 2.8 11 C 2.8 13.5 -2.8 13.5 -2.8 11 Z"
          fill="none"
          stroke="url(#pendulum-rim-sheen)"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />

        {/* Elo conector */}
        <circle
          cx="0"
          cy="14"
          r="3.2"
          fill="none"
          stroke="url(#pendulum-rim-sheen)"
          strokeWidth="1.8"
        />

        {/* Medalhão circular escuro com borda luminosa (alto contraste nos dois fundos) */}
        <circle
          cx="0"
          cy="42"
          r="26"
          fill="var(--primary-foreground)"
          stroke="url(#pendulum-rim-sheen)"
          strokeWidth="1.9"
        />

        {/* Anel interno com reflexo especular sutil */}
        <circle
          cx="0"
          cy="42"
          r="22.5"
          fill="url(#pendulum-body-surface)"
          stroke="var(--primary)"
          strokeOpacity="0.38"
          strokeWidth="0.9"
        />
        <circle cx="0" cy="42" r="22.5" fill="url(#pendulum-specular)" />

        {/* Logo LH centralizado opticamente (de src/assets/icons/icon.svg) */}
        <g
          transform="translate(0 42) scale(0.84) translate(-16.89 -20.75)"
          fill="var(--primary)"
        >
          <path d="M1.25 25.7778V6.38382L6.51515 7.99992V21.5353H14.2222V23.5555V25.7777L1.25 25.7778Z" />
          <path d="M15.0278 33.3717V13.9778L20.2929 15.5613V21.5536L23.7778 21.5557L27.2626 25.796V12.4445L32.5278 14.2223V31.9999L27.2626 30.2822V25.796H20.2929V35.111L15.0278 33.3717Z" />
        </g>

        {/* Área de toque generosa (touch-action: none só no pingente) */}
        <circle
          cx="0"
          cy="38"
          r="46"
          fill="transparent"
          className={
            canGrab
              ? isDragging
                ? "pointer-events-auto cursor-grabbing"
                : "pointer-events-auto cursor-grab"
              : "pointer-events-none"
          }
          style={{ touchAction: canGrab ? "none" : "auto" }}
          onPointerDown={canGrab ? pendantHandlers.onPointerDown : undefined}
          onPointerMove={canGrab ? pendantHandlers.onPointerMove : undefined}
          onPointerUp={canGrab ? pendantHandlers.onPointerUp : undefined}
          onPointerCancel={
            canGrab ? pendantHandlers.onPointerCancel : undefined
          }
        />
      </g>
    </svg>
  );
};

export default PendulumPendant;
