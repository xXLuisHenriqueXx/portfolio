export interface Point2D {
  x: number;
  y: number;
}

export interface TextBounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export type WipeSide = "right" | "left";

export function computePendulumClipPath(
  width: number,
  height: number,
  pivotX: number,
  pivotY: number,
  angle: number,
  side: WipeSide = "left",
  unit: "px" | "%" = "px",
): string {
  if (width <= 0 || height <= 0) {
    return "polygon(0% 0%, 50% 0%, 50% 100%, 0% 100%)";
  }

  const dx = Math.sin(angle);
  const dy = Math.cos(angle);
  const sign = side === "right" ? 1 : -1;
  const signedDistance = (p: Point2D): number =>
    sign * ((p.x - pivotX) * dy - (p.y - pivotY) * dx);

  const corners: Point2D[] = [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: width, y: height },
    { x: 0, y: height },
  ];

  const clipped: Point2D[] = [];

  for (let i = 0; i < corners.length; i++) {
    const a = corners[i];
    const b = corners[(i + 1) % corners.length];
    const da = signedDistance(a);
    const db = signedDistance(b);
    const aInside = da >= 0;
    const bInside = db >= 0;

    if (aInside && bInside) {
      clipped.push(b);
    } else if (aInside && !bInside) {
      const t = da / (da - db);
      clipped.push({
        x: a.x + t * (b.x - a.x),
        y: a.y + t * (b.y - a.y),
      });
    } else if (!aInside && bInside) {
      const t = da / (da - db);
      clipped.push({
        x: a.x + t * (b.x - a.x),
        y: a.y + t * (b.y - a.y),
      });
      clipped.push(b);
    }
  }

  if (clipped.length < 3) {
    return "polygon(0 0, 0 0, 0 0)";
  }

  const coords = clipped
    .map((p) => `${p.x.toFixed(2)}${unit} ${p.y.toFixed(2)}${unit}`)
    .join(", ");

  return `polygon(${coords})`;
}

export function computeInitialPercentClipPath(
  angle: number,
  pivotXRatio = 0.5,
  side: WipeSide = "left",
): string {
  return computePendulumClipPath(
    100,
    100,
    pivotXRatio * 100,
    0,
    angle,
    side,
    "%",
  );
}

export function computeWireXAtY(
  pivotX: number,
  pivotY: number,
  angle: number,
  y: number,
): number {
  return pivotX + (y - pivotY) * Math.tan(angle);
}

export function computeMinCoverageAngle(
  pivotX: number,
  pivotY: number,
  textBounds: TextBounds,
  marginFactor = 1.15,
  maxAllowedAngle = 1.44,
): number {
  const topOffset = Math.max(24, textBounds.top - pivotY);
  const leftSpan = Math.max(0, pivotX - textBounds.left);
  const rightSpan = Math.max(0, textBounds.right - pivotX);

  const leftAngle = Math.atan2(leftSpan, topOffset);
  const rightAngle = Math.atan2(rightSpan, topOffset);
  const requiredBase = Math.max(leftAngle, rightAngle, 0.28);

  return Math.min(requiredBase * marginFactor, maxAllowedAngle);
}

export function measureUnionTextBounds(
  heroRect: DOMRectReadOnly,
  elements: Array<HTMLElement | null>,
): TextBounds | null {
  let left = Infinity;
  let right = -Infinity;
  let top = Infinity;
  let bottom = -Infinity;
  let found = false;

  for (const el of elements) {
    if (!el) continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    found = true;
    left = Math.min(left, r.left - heroRect.left);
    right = Math.max(right, r.right - heroRect.left);
    top = Math.min(top, r.top - heroRect.top);
    bottom = Math.max(bottom, r.bottom - heroRect.top);
  }

  if (!found) return null;
  return { left, right, top, bottom };
}
