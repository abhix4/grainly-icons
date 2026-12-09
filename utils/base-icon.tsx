'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { motion } from 'motion/react';

export const PixelIconCardHoverContext = createContext(false);

interface PixelIconProps {
  svgString: string;
  size?: number;
  grid?: number;
}

export interface Dot {
  cx: number;
  cy: number;
}

export function PixelIcon({
  svgString,
  size = 50,
  grid = 25,
}: PixelIconProps) {
  const [dots, setDots] = useState<Dot[]>([]);
  const [hovered, setHovered] = useState(false);
  const [litDots, setLitDots] = useState<Set<number>>(new Set());
  const cardHovered = useContext(PixelIconCardHoverContext);
  const playing = hovered || cardHovered;

  async function svgToDots(svgString: string, grid : number): Promise<Dot[]> {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      canvas.width = grid;
      canvas.height = grid;
      const ctx = canvas.getContext('2d')!;

      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, grid, grid);
        const { data } = ctx.getImageData(0, 0, grid, grid);
        const step = 40 / grid;
        const dots: Dot[] = [];

        for (let row = 0; row < grid; row++) {
          for (let col = 0; col < grid; col++) {
            const i = (row * grid + col) * 4;
            if (data[i + 3] > 180) {
              dots.push({
                cx: (col + 0.5) * step,
                cy: (row + 0.5) * step,
              });
            }
          }
        }
        resolve(dots);
      };

      img.src = 'data:image/svg+xml;base64,' + btoa(svgString);
    });
  }

  useEffect(() => {
    svgToDots(svgString, grid).then(setDots);
  }, [svgString, grid]);

  useEffect(() => {
    if (!playing || dots.length === 0) return;

    const interval = setInterval(() => {
      const count = Math.min(30, dots.length);
      const indices = Array.from({ length: dots.length }, (_, index) => index);
      // Partially shuffle to select unique dots in a bounded number of steps.
      for (let index = 0; index < count; index++) {
        const selected = index + Math.floor(Math.random() * (indices.length - index));
        [indices[index], indices[selected]] = [indices[selected], indices[index]];
      }
      setLitDots(new Set(indices.slice(0, count)));
    }, 300);

    return () => clearInterval(interval);
  }, [playing, dots]);

  const step = 40 / grid;
  const r = step * 0.35;

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 50 50"
      preserveAspectRatio="xMidYMid meet"
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => {
        setHovered(false);
        setLitDots(new Set());
      }}
      style={{ cursor: 'arrow' }}
    >
      {dots.map((dot, i) => (
        <motion.circle
          key={i}
          cx={dot.cx}
          cy={dot.cy}
          r={r}
          animate={{
            fill: playing
              ? litDots.has(i)
                ? '#b7b7b7'
                : '#000000'
              : '#b7b7b7',
          }}
          transition={{
            fill: { duration: 0.08, ease: 'easeInOut' },
          }}
          style={{ transformOrigin: `${dot.cx}px ${dot.cy}px` }}
        />
      ))}
    </motion.svg>
  );
}