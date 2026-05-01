// Lightweight India bubble map. Renders proportional circles at
// state-capital coordinates (no external map lib required).
// Background is a stylised India outline (simplified path).

import { useState } from "react";
import { formatINR } from "@/data/dashboardData";

type Geo = { state: string; sales: number; orders: number };

// Approx lat/long for state capitals — projected to a 0-100 viewport
// using a simple equirectangular projection over India's bounding box.
const COORDS: Record<string, [number, number]> = {
  Delhi: [77.10, 28.70],
  Karnataka: [77.59, 12.97],
  Telangana: [78.49, 17.38],
  Rajasthan: [75.79, 26.92],
  "West Bengal": [88.36, 22.57],
  Maharashtra: [73.85, 18.52],
  "Uttar Pradesh": [80.95, 26.85],
  Kerala: [76.27, 9.93],
  Punjab: [74.86, 30.91],
  Haryana: [77.03, 28.46],
  Tripura: [91.99, 23.84],
  Assam: [91.74, 26.14],
  Gujarat: [72.57, 23.02],
  "Tamil Nadu": [80.27, 13.08],
  "Madhya Pradesh": [77.41, 23.26],
  Bihar: [85.13, 25.59],
  Odisha: [85.83, 20.30],
};

// Bounding box for India
const LON_MIN = 68, LON_MAX = 97.5, LAT_MIN = 6.5, LAT_MAX = 35.5;

function project(lon: number, lat: number): [number, number] {
  const x = ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * 100;
  const y = (1 - (lat - LAT_MIN) / (LAT_MAX - LAT_MIN)) * 100;
  return [x, y];
}

// Simplified India outline (stylised silhouette) — purely decorative.
const INDIA_PATH =
  "M30,12 L40,8 L52,10 L60,6 L68,10 L74,18 L82,16 L88,22 L92,30 L88,38 L82,44 L78,52 L72,62 L66,74 L58,86 L52,92 L46,86 L40,76 L34,66 L28,58 L22,50 L18,40 L20,30 L24,22 Z";

export function IndiaBubbleMap({ data }: { data: Geo[] }) {
  const [hover, setHover] = useState<Geo | null>(null);
  const max = Math.max(...data.map((d) => d.sales), 1);

  return (
    <div className="relative w-full aspect-[4/5]">
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <defs>
          <radialGradient id="bubbleGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="hsl(var(--accent))" stopOpacity="0.95" />
            <stop offset="100%" stopColor="hsl(var(--accent))" stopOpacity="0.4" />
          </radialGradient>
          <linearGradient id="indiaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(var(--primary) / 0.10)" />
            <stop offset="100%" stopColor="hsl(var(--primary) / 0.04)" />
          </linearGradient>
        </defs>

        {/* India silhouette */}
        <path
          d={INDIA_PATH}
          fill="url(#indiaFill)"
          stroke="hsl(var(--primary) / 0.4)"
          strokeWidth="0.4"
          strokeLinejoin="round"
        />

        {/* State bubbles */}
        {data.map((d) => {
          const c = COORDS[d.state];
          if (!c) return null;
          const [x, y] = project(c[0], c[1]);
          const r = 1.2 + (d.sales / max) * 6;
          return (
            <g key={d.state} onMouseEnter={() => setHover(d)} onMouseLeave={() => setHover(null)}>
              <circle cx={x} cy={y} r={r + 1} fill="hsl(var(--accent) / 0.15)" />
              <circle
                cx={x}
                cy={y}
                r={r}
                fill="url(#bubbleGrad)"
                stroke="hsl(var(--primary))"
                strokeWidth="0.2"
                className="cursor-pointer transition-all hover:opacity-80"
              />
            </g>
          );
        })}
      </svg>

      {/* Tooltip */}
      {hover && (
        <div className="absolute top-3 right-3 bg-card border border-border rounded-lg px-3 py-2 shadow-lg text-xs">
          <div className="font-semibold">{hover.state}</div>
          <div className="text-muted-foreground">
            {formatINR(hover.sales)} · {hover.orders.toLocaleString("en-IN")} orders
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-2 left-3 flex items-center gap-2 text-[10px] text-muted-foreground">
        <div className="w-2 h-2 rounded-full bg-accent" />
        <span>Bubble size = net sales</span>
      </div>
    </div>
  );
}
