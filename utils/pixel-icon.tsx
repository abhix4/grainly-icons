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

// Each cell has two bits of coverage. Keep the three compact paths at rest.
// Only the hovered icon needs individually addressable dots.
function dotPaths(dots: string, separate: boolean) {
  const paths = ["", "", "", ""];
  const bytes = atob(dots);
  const marks = [];
  for (let i = 0; i < bytes.length; i++) {
    const packed = bytes.charCodeAt(i);
    for (let j = 0; j < 4; j++) {
      const level = (packed >> (2 * j)) & 3;
      if (!level) continue;
      const cell = 4 * i + j;
      const d = `M${cell % 24} ${Math.floor(cell / 24)}h0`;
      if (separate) marks.push(<path key={cell} d={d} opacity={level / 3} />);
      else paths[level] += d;
    }
  }
  return separate ? marks : paths.map((d, level) => d && <path key={level} d={d} opacity={level / 3} />);
}

function TwinklingDots({ dots }: { dots: string }) {
  const group = useRef<SVGGElement>(null);
  const marks = useMemo(() => dotPaths(dots, true), [dots]);

  useEffect(() => {
    if (!group.current) return;
    const elements = Array.from(group.current.querySelectorAll("path"));
    const count = Math.min(30, elements.length);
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
  const still = useMemo(() => dotPaths(dots, false), [dots]);
  const [hovered, setHovered] = useState(false);
  const fromCard = useContext(PixelIconCardHoverContext);
  const playing = useIconMotion(hovered) || fromCard;
  const labelled = props["aria-label"] || props["aria-labelledby"];
  const pixels = Number(size);
  // Smaller dots need more ink. At display sizes, leave space between them.
  const diameter = pixels <= 32 ? 1 : pixels >= 64 ? 0.84 : 0.91;
  // Even-pixel spacing lands dot centers between physical pixels at 1×.
  const origin = pixels > 0 && pixels % 48 === 0 ? -0.5 - 12 / pixels : -0.5;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`${origin} ${origin} 24 24`}
      fill="none"
      stroke="currentColor"
      strokeWidth={diameter}
      strokeLinecap="round"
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
      {playing ? <TwinklingDots dots={dots} /> : still}
    </svg>
  );
}
