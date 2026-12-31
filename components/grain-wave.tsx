"use client";

import { useEffect, useRef } from "react";

function drawWave(ctx: CanvasRenderingContext2D, compact: boolean) {
  // Keep the grains distinct when the artwork shrinks beside the mobile CTA.
  const columns = compact ? 60 : 102;
  const rows = compact ? 21 : 35;
  const radius = compact ? 4 : 2.4;
  const { sin, cos, PI } = Math;

  ctx.setTransform(3, 0, 0, 3, 0, 0);
  ctx.clearRect(0, 0, 560, 258);
  ctx.fillStyle = "#ff5015";

  // Fold a grid along two axes, tapering the dots at the fabric's edges.
  for (let j = 1; j < rows; j++) {
    const v = j / rows;
    const size = radius * sin(v * PI) ** 0.43;
    for (let i = 1; i < columns; i++) {
      const u = i / columns;
      const x = 12 + 492 * u - 25 * cos(7.3 * u + 2 * v + 2.07) + 20 * sin(4 * v + 2 * u);
      const y =
        88 +
        92 * v +
        6 * u +
        41 * sin(9.68 * u + 2.2 * v - 0.9) +
        17 * cos(12.88 * u - 1.65 * v + 1.3) +
        17 * cos(2 * v + 3.77 * u);
      const shade = 0.82 + 0.18 * cos(2 * PI * u - 4.4 + v);
      const r = size * sin(u * PI) ** 0.6 * shade;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 2 * PI);
      ctx.fill();
    }
  }
}

export default function GrainWave() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;

    const compact = window.matchMedia("(max-width: 640px)");
    const draw = () => drawWave(ctx, compact.matches);
    draw();
    compact.addEventListener("change", draw);
    return () => compact.removeEventListener("change", draw);
  }, []);

  return <canvas className="wave" ref={canvas} width={1680} height={774} aria-hidden="true" />;
}
