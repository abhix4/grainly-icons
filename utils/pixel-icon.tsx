"use client";

import {
  createContext, useContext, useEffect, useImperativeHandle, useMemo, useRef, useState,
  useSyncExternalStore,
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

// A single observer tracks CSS sizing across the gallery. The SVG viewport
// stays stable while its contents animate.
const sizeListeners = new WeakMap<Element, (pixels: number) => void>();
let sizeObserver: ResizeObserver | undefined;

function useIconSize(size: number | string, ref: IconProps["ref"]) {
  const svg = useRef<SVGSVGElement>(null);
  useImperativeHandle(ref, () => svg.current!, []);
  const initial = Math.round(Number(typeof size === "string" ? size.replace(/px$/, "") : size));
  const [override, setOverride] = useState<number>();

  useEffect(() => {
    const node = svg.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    sizeObserver ??= new ResizeObserver((entries) => {
      for (const { target, contentRect } of entries) {
        const pixels = Math.round(Math.min(contentRect.width, contentRect.height));
        if (pixels > 0) sizeListeners.get(target)?.(pixels);
      }
    });
    sizeListeners.set(node, (pixels) => setOverride(pixels === initial ? undefined : pixels));
    sizeObserver.observe(node);
    return () => {
      sizeObserver?.unobserve(node);
      sizeListeners.delete(node);
    };
  }, [initial]);

  return { svg, pixels: override ?? initial };
}

function dotLayout(pixels: number) {
  if (pixels > 0 && pixels < 28) {
    // Keep one cell per pixel for fine details like the keys on Keyboard.
    const grid = Math.max(12, pixels);
    return { grid, span: grid, compact: true, diameter: 0.98, origin: -0.5 };
  }
  if (pixels >= 28 && pixels < 48) {
    // At odd sizes the extra pixel goes in the margin, keeping dot centers
    // exactly two pixels apart.
    const span = pixels / 2;
    return { grid: Math.floor(span), span, compact: false, diameter: 0.86, origin: -0.75 };
  }
  const origin = pixels > 0 && pixels % 48 === 0 ? -0.5 - 12 / pixels : -0.5;
  return { grid: sourceGrid, span: sourceGrid, compact: false, diameter: pixels >= 64 ? 0.84 : 0.91, origin };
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
      const coverage = ink / (3 * sourceGrid * sourceGrid);
      if (compact) {
        // Mirror the texture around both axes. A checkerboard starting at
        // one corner gives opposite edges of even-sized icons different ink.
        const phase = Math.min(x, grid - 1 - x) + Math.min(y, grid - 1 - y);
        const level = coverage < 0.12 ? 0 : coverage < 0.29 ? 1 : coverage < 0.48 ? 2 : 3;
        mask[y * grid + x] = phase % 2 ? Math.min(2, level) : level;
      } else {
        mask[y * grid + x] = Math.min(3, Math.round(4.8 * coverage));
      }
    }
  }
  return mask;
}

// Keep at most three paths at rest. Only the hovered icon needs separate dots.
const compactInk = [0, 0.38, 0.56, 1];
const regularInk = [0, 1 / 3, 2 / 3, 1];

type DotPattern = { mask: Uint8Array; grid: number; ink: number[] };

function dotPaths({ mask, grid, ink }: DotPattern, separate: boolean) {
  const paths = ["", "", "", ""];
  const marks = [];
  for (let i = 0; i < mask.length; i++) {
    const level = mask[i];
    if (!level) continue;
    const d = `M${i % grid} ${Math.floor(i / grid)}h0`;
    if (separate) marks.push(<path key={i} d={d} opacity={ink[level]} />);
    else paths[level] += d;
  }
  return separate ? marks : paths.map((d, level) => d && <path key={level} d={d} opacity={ink[level]} />);
}

function TwinklingDots({ pattern }: { pattern: DotPattern }) {
  const group = useRef<SVGGElement>(null);
  const marks = useMemo(() => dotPaths(pattern, true), [pattern]);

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
  ref,
  ...props
}: IconProps & { dots: string }) {
  const { svg, pixels } = useIconSize(props.width ?? size, ref);
  const { grid, span, compact, diameter, origin } = dotLayout(pixels);
  const pattern = useMemo(() => ({
    grid,
    mask: dotMask(dots, grid, compact),
    ink: compact ? compactInk : regularInk,
  }), [dots, grid, compact]);
  const still = useMemo(() => dotPaths(pattern, false), [pattern]);
  const [hovered, setHovered] = useState(false);
  const fromCard = useContext(PixelIconCardHoverContext);
  const playing = useIconMotion(hovered) || fromCard;
  const labelled = props["aria-label"] || props["aria-labelledby"];
  return (
    <svg
      ref={svg}
      width={size}
      height={size}
      viewBox={`${origin} ${origin} ${span} ${span}`}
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
      {playing ? <TwinklingDots pattern={pattern} /> : still}
    </svg>
  );
}
