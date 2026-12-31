"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

export const PixelIconCardHoverContext = createContext(false);

interface PixelIconProps {
  svgString: string;
  size?: number;
  grid?: number;
}

// A zero-length line with a round cap draws a dot. Grouping dots in paths
// keeps the DOM small even when hundreds of icons are visible.
function sampleDots(image: HTMLImageElement, grid: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = grid;
  const ctx = canvas.getContext("2d");
  if (!ctx) return [];
  ctx.drawImage(image, 0, 0, grid, grid);
  const { data } = ctx.getImageData(0, 0, grid, grid);
  const dots = [];
  for (let i = 0; i < grid * grid; i++) {
    if (data[i * 4 + 3] > 180) {
      dots.push(`M${(i % grid) + 0.5} ${Math.floor(i / grid) + 0.5}h0`);
    }
  }
  return dots;
}

export function PixelIcon({ svgString, size = 50, grid = 25 }: PixelIconProps) {
  const [dots, setDots] = useState<string[]>([]);
  const [hovered, setHovered] = useState(false);
  const [frame, setFrame] = useState(0);
  const reducedMotion = useReducedMotion();
  const cardHovered = useContext(PixelIconCardHoverContext);
  const playing = (hovered || cardHovered) && !reducedMotion;

  useEffect(() => {
    const image = new Image();
    image.onload = () => setDots(sampleDots(image, grid));
    image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgString);
    return () => {
      image.onload = null;
    };
  }, [svgString, grid]);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setFrame((n) => n + 1), 180);
    return () => clearInterval(timer);
  }, [playing]);

  let solid = "";
  let glints = "";
  for (let i = 0; i < dots.length; i++) {
    if (playing && Math.sin(i * 127.1 + frame * 311.7) > 0.83) glints += dots[i];
    else solid += dots[i];
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${grid} ${grid}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={0.91}
      strokeLinecap="round"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-hidden="true"
    >
      <path d={solid} />
      {glints && <path d={glints} opacity={0.32} />}
    </svg>
  );
}
