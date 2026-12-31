"use client";

import { createContext, useContext, useId, useMemo, useState, type ComponentProps } from "react";
import { useReducedMotion } from "motion/react";

export const PixelIconCardHoverContext = createContext(false);

export type IconProps = ComponentProps<"svg"> & {
  size?: number | string;
};

// Each cell in the 24 × 24 grid has two bits of coverage. A zero-length line
// with a round cap draws a dot. Grouping by coverage keeps each SVG to 3 paths.
function dotPaths(dots: string) {
  const paths = ["", "", "", ""];
  const bytes = atob(dots);
  for (let i = 0; i < bytes.length; i++) {
    const packed = bytes.charCodeAt(i);
    for (let j = 0; j < 4; j++) {
      const level = (packed >> (2 * j)) & 3;
      const cell = 4 * i + j;
      if (level) paths[level] += `M${cell % 24} ${Math.floor(cell / 24)}h0`;
    }
  }
  return paths;
}

export function PixelIcon({
  dots,
  size = 50,
  onMouseEnter,
  onMouseLeave,
  children,
  ...props
}: IconProps & { dots: string }) {
  const paths = useMemo(() => dotPaths(dots), [dots]);
  const [hovered, setHovered] = useState(false);
  const fromCard = useContext(PixelIconCardHoverContext);
  const reducedMotion = useReducedMotion();
  const playing = (hovered || fromCard) && !reducedMotion;
  const id = useId();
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
      stroke={playing ? `url(#${id})` : "currentColor"}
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
      {playing && (
        <defs>
          <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="-14" y1="0" x2="0" y2="7">
            <stop stopColor="currentColor" />
            <stop offset="0.5" stopColor="currentColor" stopOpacity="0.38" />
            <stop offset="1" stopColor="currentColor" />
            <animateTransform
              attributeName="gradientTransform"
              type="translate"
              from="0 0"
              to="60 0"
              dur="1.45s"
              repeatCount="indefinite"
            />
          </linearGradient>
        </defs>
      )}
      {paths.map((d, level) => d && <path key={level} d={d} opacity={level / 3} />)}
    </svg>
  );
}
