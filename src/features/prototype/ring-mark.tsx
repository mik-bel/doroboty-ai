import { useEffect, useRef } from "react";

/*
 * The untangled ring: the "after" form of the v3 landing's knot, drawn once and left still.
 * Same palette and conic gradient as prototypes/landing-doroboty/v3/app.js at u = 1 (fully a circle),
 * so it stays one coloured form per screen. No animation, no scroll behaviour.
 */
const TAU = Math.PI * 2;
type RGB = [number, number, number];
const PAL: RGB[] = [
  [111, 155, 255],
  [155, 107, 255],
  [229, 140, 240],
  [255, 143, 184],
  [255, 179, 138],
];
const RING_STOPS: RGB[] = [...PAL, PAL[0]];
const rgba = (c: RGB, a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

export function RingMark({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const canvas = cv;
    const g = ctx;

    function draw() {
      const size = canvas.clientWidth;
      if (!size) return;
      const dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, size, size);
      const c = size / 2;
      const R = size * 0.34;
      const blob = (x: number, y: number, r: number, col: string, al: number) => {
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, `rgba(${col},${al})`);
        gr.addColorStop(1, `rgba(${col},0)`);
        g.fillStyle = gr;
        g.fillRect(x - r, y - r, r * 2, r * 2);
      };
      blob(c, c, R * 1.45, "155,107,255", 0.2);
      blob(c + R * 0.3, c + R * 0.25, R * 1.1, "255,143,184", 0.18);
      blob(c - R * 0.35, c - R * 0.3, R * 1.1, "111,155,255", 0.18);
      blob(c + R * 0.4, c - R * 0.3, R * 0.8, "255,179,138", 0.13);
      g.lineJoin = "round";
      g.lineCap = "round";
      let stroke: string | CanvasGradient = rgba(RING_STOPS[1], 0.9);
      if (typeof g.createConicGradient === "function") {
        const cg = g.createConicGradient(-Math.PI / 2, c, c);
        RING_STOPS.forEach((col, i) =>
          cg.addColorStop(i / (RING_STOPS.length - 1), rgba(col, 0.9)),
        );
        stroke = cg;
      }
      g.strokeStyle = stroke;
      g.beginPath();
      g.arc(c, c, R, 0, TAU);
      g.globalAlpha = 0.09;
      g.lineWidth = 18;
      g.stroke();
      g.globalAlpha = 0.9;
      g.lineWidth = 3.5;
      g.stroke();
      g.globalAlpha = 1;
    }

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  return <canvas ref={ref} className={`ring-mark ${className}`} aria-hidden="true" />;
}
