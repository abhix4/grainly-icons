"use client";

import { useEffect, useRef } from "react";

export default function GrainWave() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;

    // Project a dot grid onto two intersecting waves, tapering the outer rows.
    ctx.setTransform(3, 0, 0, 3, 0, 0);
    ctx.clearRect(0, 0, 720, 320);
    ctx.fillStyle = "#ff5015";
    for (let row = 1; row < 42; row++) {
      const v = row / 42;
      for (let col = 1; col < 120; col++) {
        const u = col / 120;
        const x = 35 + u * 650 + 35 * Math.sin(v * 3.6 + u * 4.5);
        const y =
          160 +
          98 * (v - 0.5) +
          48 * Math.sin(8.1 * u + 3.5 * v - 1.1) +
          23 * Math.cos(13 * u - 3 * v + 1);
        const r = 2.28 * Math.sin(u * Math.PI) ** 0.62 * Math.sin(v * Math.PI) ** 0.41;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, []);

  return <canvas className="wave" ref={canvas} width={2160} height={960} aria-hidden="true" />;
}
