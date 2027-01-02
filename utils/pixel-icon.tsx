"use client";

import {
  createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore,
  type ComponentProps,
} from "react";
import { animate } from "motion/mini";

export const PixelIconCardHoverContext = createContext(false);

export type IconProps = ComponentProps<"svg"> & {
  size?: number | string;
};

const motionQuery = "(prefers-reduced-motion: no-preference) and (any-hover: hover)";
const motionEnabled = () => window.matchMedia(motionQuery).matches;
const inactive = () => false;
const skip = () => () => {};

function subscribeToMotion(update: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

// Only the hovered card or standalone icon needs to watch for preference changes.
export function useIconMotion(hovered: boolean) {
  return useSyncExternalStore(
    hovered ? subscribeToMotion : skip,
    hovered ? motionEnabled : inactive,
    inactive,
  );
}

const sourceGrid = 24;

function dotLayout(size: number | string) {
  const pixels = Number(typeof size === "string" ? size.replace(/px$/, "") : size);
  if (pixels > 0 && pixels < 28) {
    // Keep one cell per pixel for fine details like the keys on Keyboard.
    const grid = Math.min(sourceGrid, Math.max(12, Math.round(pixels)));
    return { grid, compact: true, diameter: 0.96, origin: -0.5 };
  }
  if (pixels >= 28 && pixels < 48) {
    // Two pixels per dot, aligned to pixel centers at 1×.
    const grid = Math.round(pixels / 2);
    return { grid, compact: false, diameter: 0.86, origin: -0.75 };
  }
  const origin = pixels > 0 && pixels % 48 === 0 ? -0.5 - 12 / pixels : -0.5;
  return { grid: sourceGrid, compact: false, diameter: pixels >= 64 ? 0.84 : 0.91, origin };
}

function dotMask(dots: string, grid: number, compact: boolean) {
  const bytes = atob(dots);
  const source = new Uint8Array(sourceGrid * sourceGrid);
  for (let i = 0; i < source.length; i++) {
    source[i] = (bytes.charCodeAt(i >> 2) >> (2 * (i % 4))) & 3;
  }
  if (grid === sourceGrid && !compact) return source;

  // Average the coverage in each output cell instead of dropping thin strokes.
  // Use integer boundaries so mirrored edges receive identical weights.
  const mask = new Uint8Array(grid * grid);
  for (let y = 0; y < grid; y++) {
    const top = y * sourceGrid;
    const bottom = top + sourceGrid;
    for (let x = 0; x < grid; x++) {
      const left = x * sourceGrid;
      const right = left + sourceGrid;
      let ink = 0;
      for (let row = Math.floor(top / grid); row * grid < bottom; row++) {
        const height = Math.min(bottom, (row + 1) * grid) - Math.max(top, row * grid);
        for (let col = Math.floor(left / grid); col * grid < right; col++) {
          const width = Math.min(right, (col + 1) * grid) - Math.max(left, col * grid);
          ink += source[row * sourceGrid + col] * width * height;
        }
      }
      // Boost partial coverage to compensate for the gaps. At one pixel per
      // cell alternate the ink strength so adjacent pixels stay distinct.
      const peak = compact && (x + y) % 2 ? 1 : 3;
      mask[y * grid + x] = Math.min(peak, Math.round((1.6 * ink) / (sourceGrid * sourceGrid)));
    }
  }
  return mask;
}

// Keep at most three paths at rest. Only the hovered icon needs separate dots.
function dotPaths(mask: Uint8Array, grid: number, separate: boolean) {
  const paths = ["", "", "", ""];
  const marks = [];
  for (let i = 0; i < mask.length; i++) {
    const level = mask[i];
    if (!level) continue;
    const d = `M${i % grid} ${Math.floor(i / grid)}h0`;
    if (separate) marks.push(<path key={i} d={d} opacity={level / 3} />);
    else paths[level] += d;
  }
  return separate ? marks : paths.map((d, level) => d && <path key={level} d={d} opacity={level / 3} />);
}

function TwinklingDots({ mask, grid }: { mask: Uint8Array; grid: number }) {
  const group = useRef<SVGGElement>(null);
  const marks = useMemo(() => dotPaths(mask, grid, true), [mask, grid]);

  useEffect(() => {
    if (!group.current) return;
    const elements = Array.from(group.current.querySelectorAll("path"));
    // A compact glyph like Minus can have fewer than 30 dots. Keep some lit
    // so each shuffle still changes the pattern.
    const count = elements.length <= 30 ? Math.ceil(elements.length / 2) : 30;
    const transition = { duration: 0.08, ease: "easeInOut" } as const;
    let dimmed = new Set<SVGPathElement>();

    function twinkle() {
      // Partial shuffle selects distinct dots, just as in the original renderer.
      for (let i = 0; i < count; i++) {
        const j = i + Math.floor(Math.random() * (elements.length - i));
        [elements[i], elements[j]] = [elements[j], elements[i]];
      }
      const next = new Set(elements.slice(0, count));
      const brighten = [...dimmed].filter((dot) => !next.has(dot));
      const dim = [...next].filter((dot) => !dimmed.has(dot));
      if (brighten.length) animate(brighten, { strokeOpacity: 1 }, transition);
      // Black at 28% opacity on white gives the original #b7b7b7 gray.
      if (dim.length) animate(dim, { strokeOpacity: 0.28 }, transition);
      dimmed = next;
    }

    twinkle();
    const timer = window.setInterval(twinkle, 300);
    return () => {
      window.clearInterval(timer);
      for (const dot of elements) {
        dot.getAnimations().forEach((animation) => animation.cancel());
        dot.style.removeProperty("stroke-opacity");
      }
    };
  }, [marks]);

  return <g ref={group}>{marks}</g>;
}

export function PixelIcon({
  dots,
  size = 50,
  onMouseEnter,
  onMouseLeave,
  children,
  ...props
}: IconProps & { dots: string }) {
  const { grid, compact, diameter, origin } = dotLayout(props.width ?? size);
  const mask = useMemo(() => dotMask(dots, grid, compact), [dots, grid, compact]);
  const still = useMemo(() => dotPaths(mask, grid, false), [mask, grid]);
  const [hovered, setHovered] = useState(false);
  const fromCard = useContext(PixelIconCardHoverContext);
  const playing = useIconMotion(hovered) || fromCard;
  const labelled = props["aria-label"] || props["aria-labelledby"];
  return (
    <svg
      width={size}
      height={size}
      viewBox={`${origin} ${origin} ${grid} ${grid}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={diameter}
      strokeLinecap={compact ? "square" : "round"}
      aria-hidden={labelled ? undefined : true}
      role={labelled ? "img" : undefined}
      {...props}
      onMouseEnter={(event) => {
        setHovered(true);
        onMouseEnter?.(event);
      }}
      onMouseLeave={(event) => {
        setHovered(false);
        onMouseLeave?.(event);
      }}
    >
      {children}
      {playing ? <TwinklingDots mask={mask} grid={grid} /> : still}
    </svg>
  );
}
