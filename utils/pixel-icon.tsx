"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ComponentProps } from "react";
import { animate } from "motion/mini";

export const PixelIconCardHoverContext = createContext(false);

export type IconProps = ComponentProps<"svg"> & {
  size?: number | string;
};

// Two bits of coverage per cell. A zero-length line with a round cap draws a dot.
// At rest the entire icon uses at most three paths. Only the active icon needs
// separate strips of dots for the wave.
function dotPaths(dots: string, strips: number) {
  const paths = Array.from({ length: strips }, () => ["", "", "", ""]);
  const bytes = atob(dots);
  for (let i = 0; i < bytes.length; i++) {
    const packed = bytes.charCodeAt(i);
    for (let j = 0; j < 4; j++) {
      const level = (packed >> (2 * j)) & 3;
      const cell = 4 * i + j;
      const x = cell % 24;
      if (level) paths[Math.floor((x * strips) / 24)][level] += `M${x} ${Math.floor(cell / 24)}h0`;
    }
  }
  return paths.filter((strip) => strip.some(Boolean));
}

function strokes(paths: string[] = []) {
  return paths.map((d, level) => d && <path key={level} d={d} opacity={level / 3} />);
}

function DotWave({ dots }: { dots: string }) {
  const group = useRef<SVGGElement>(null);
  const strips = useMemo(() => dotPaths(dots, 8), [dots]);

  useEffect(() => {
    if (!group.current) return;
    const elements = Array.from(group.current.children);
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Start a new timeline on every entry, independent of the SVG's document time.
    function play() {
      if (preference.matches) return;
      const wave = animate(
        elements,
        {
          transform: [
            "translateY(0px) scaleY(1)",
            "translateY(-1.6px) scaleY(0.92)",
            "translateY(0.55px) scaleY(0.97)",
            "translateY(0px) scaleY(1)",
            "translateY(0px) scaleY(1)",
          ],
          opacity: [1, 0.55, 1, 1, 1],
        },
        {
          delay: (i) => i * 0.025,
          duration: 1,
          times: [0, 0.13, 0.33, 0.54, 1],
          ease: "easeInOut",
          repeat: Infinity,
        },
      );
      return () => wave.cancel();
    }

    let stop = play();
    function update() {
      stop?.();
      stop = play();
    }
    preference.addEventListener("change", update);
    return () => {
      preference.removeEventListener("change", update);
      stop?.();
    };
  }, [strips]);

  return (
    <g ref={group}>
      {strips.map((paths, index) => (
        <g key={index} style={{ transformOrigin: "center" }}>
          {strokes(paths)}
        </g>
      ))}
    </g>
  );
}

export function PixelIcon({
  dots,
  size = 50,
  onMouseEnter,
  onMouseLeave,
  children,
  ...props
}: IconProps & { dots: string }) {
  const still = useMemo(() => strokes(dotPaths(dots, 1)[0]), [dots]);
  const [hovered, setHovered] = useState(false);
  const fromCard = useContext(PixelIconCardHoverContext);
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
      {hovered || fromCard ? <DotWave dots={dots} /> : still}
    </svg>
  );
}
