import type { ReactNode } from "react";
import type { BackgroundDef, BgCtx } from "../../bgkit";
import { isDark, mix } from "@/lib/color";
import { between, type Rng } from "@/lib/rng";
import { f, SEASONAL, tone, tones } from "./_kit";

export const FIR = ["#1f5c3a", "#2f7d4f", "#4c9a68"];
const RED = "#c0202b", GOLD = "#dca62f", CREAM = "#f6ead0";
export const BAUBLES = [RED, GOLD, "#2f7d4f", CREAM];

/** The needles of a fir twig 100 units long, from its stem at 0,0 to its tip at 100,0. */
function needles(rng: Rng, long: number): string {
  let d = "";
  for (let x = 4; x <= 98; x += 3.4) {
    const len = long * (1 - (x / 100) ** 2 * 0.55);
    for (const side of [-1, 1]) {
      const a = between(rng, 0.62, 0.95), l = len * between(rng, 0.82, 1.08);
      d += `M${f(x)},0 l${f(Math.cos(a) * l)},${f(side * Math.sin(a) * l)} `;
    }
  }
  return `${d}M97,0 l10,0`;
}

/** A fir twig: dark needles underneath, lighter ones on top. */
export function Twig({ x, y, size, turn, colours, rng }: { x: number; y: number; size: number; turn: number; colours: string[]; rng: Rng }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(turn)}) scale(${(size / 100).toFixed(3)})`} fill="none" strokeLinecap="round">
      <path d={needles(rng, 27)} stroke={colours[0]} strokeWidth={3.4} />
      <path d={needles(rng, 21)} stroke={colours[1]} strokeWidth={2.2} />
      <path d={needles(rng, 11)} stroke={colours[2]} strokeWidth={1.4} />
      <path d="M0,0 H98" stroke="#6b4a2a" strokeWidth={2.6} />
    </g>
  );
}

/** A glass ball of radius r hanging from its cap; x,y is its centre. */
export function Bauble({ x, y, r, fill, trim, style }: { x: number; y: number; r: number; fill: string; trim: string; style: number }) {
  const s = r / 20;
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${s.toFixed(3)})`}>
      <circle cy={-26.5} r={3} fill="none" stroke={trim} strokeWidth={1.3} />
      <rect x={-5} y={-24.5} width={10} height={6} rx={1.4} fill={trim} />
      <circle r={20} fill={fill} />
      {style === 0 && <path d="M-19.2,-5.5 Q0,1 19.2,-5.5 M-19.2,5.5 Q0,12 19.2,5.5" fill="none" stroke={trim} strokeWidth={1.8} />}
      {style === 0 && [-12, -4, 4, 12].map((dx) => <circle key={dx} cx={dx} cy={3 - (dx * dx) / 90} r={1.5} fill={trim} />)}
      {style === 1 && <path d="M-18.6,-7 L-12.4,0 L-6.2,-5 L0,2 L6.2,-5 L12.4,0 L18.6,-7" fill="none" stroke={trim} strokeWidth={1.8} strokeLinejoin="round" />}
      {style === 2 && [0, 60, 120].map((a) => <path key={a} d="M0,-9 V9 M-2.6,-7 L0,-4.4 L2.6,-7 M-2.6,7 L0,4.4 L2.6,7" fill="none" stroke={trim} strokeWidth={1.4} strokeLinecap="round" transform={`rotate(${a})`} />)}
      <path d="M-19,6 A20,20 0 0 0 19,6 A23,23 0 0 1 -19,6 Z" fill="#000" opacity={0.16} />
      <ellipse cx={-8} cy={-10} rx={4.6} ry={2.8} fill="#fff" opacity={0.55} transform="rotate(-38 -8 -10)" />
    </g>
  );
}

/** Two holly leaves and three berries, about 60 units wide, centred on the berries. */
const HOLLY = "M0,0 Q4,-4 5,-10 Q10,-6 14,-13 Q18,-6 24,-10 Q26,-4 36,0 Q26,4 24,10 Q18,6 14,13 Q10,6 5,10 Q4,4 0,0 Z";
export function Holly({ x, y, size, turn, leaf, vein, berry }: { x: number; y: number; size: number; turn: number; leaf: string; vein: string; berry: string }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(turn)}) scale(${(size / 60).toFixed(3)})`}>
      {[-24, 204].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d={HOLLY} fill={leaf} stroke={vein} strokeWidth={0.7} />
          <path d="M3,0 H32" stroke={vein} strokeWidth={0.9} strokeLinecap="round" />
        </g>
      ))}
      {[[-4.5, 1.5], [4.5, 1.5], [0, -5.5]].map(([bx, by]) => (
        <g key={bx}>
          <circle cx={bx} cy={by} r={5} fill={berry} />
          <circle cx={bx - 1.6} cy={by - 1.7} r={1.2} fill="#fff" opacity={0.7} />
        </g>
      ))}
    </g>
  );
}

/** A wrapped present standing on x (its middle), y. */
export function Gift({ x, y, w, h, paper, ribbon }: { x: number; y: number; w: number; h: number; paper: string; ribbon: string }) {
  const b = Math.min(w, h) * 0.3, top = y - h;
  return (
    <g>
      <rect x={x - w / 2} y={top} width={w} height={h} rx={w * 0.03} fill={paper} />
      <rect x={x + w * 0.09} y={top} width={w * 0.41} height={h} fill="#000" opacity={0.07} />
      <rect x={x - w * 0.09} y={top} width={w * 0.18} height={h} fill={ribbon} />
      <rect x={x - w * 0.54} y={top - h * 0.05} width={w * 1.08} height={h * 0.22} rx={w * 0.03} fill={paper} />
      <rect x={x - w * 0.54} y={top + h * 0.15} width={w * 1.08} height={h * 0.035} fill="#000" opacity={0.16} />
      <rect x={x - w * 0.09} y={top - h * 0.05} width={w * 0.18} height={h * 0.22} fill={ribbon} />
      {[-1, 1].map((d) => (
        <path key={d} d={`M${f(x)},${f(top - h * 0.05)} C${f(x + d * b * 0.5)},${f(top - b * 1.7)} ${f(x + d * b * 1.9)},${f(top - b * 1.4)} ${f(x + d * b * 1.5)},${f(top - b * 0.55)} C${f(x + d * b * 1.2)},${f(top - b * 0.1)} ${f(x + d * b * 0.4)},${f(top - h * 0.05)} ${f(x)},${f(top - h * 0.05)} Z`} fill={ribbon} stroke="#000" strokeOpacity={0.14} strokeWidth={b * 0.06} />
      ))}
      <circle cx={x} cy={top - h * 0.06} r={b * 0.27} fill={ribbon} stroke="#000" strokeOpacity={0.18} strokeWidth={b * 0.06} />
    </g>
  );
}

/** A lit candle standing on x, y. */
function Candle({ x, y, w, h, wax, glow }: { x: number; y: number; w: number; h: number; wax: string; glow: string }) {
  const top = y - h, fl = w * 1.15;
  return (
    <g>
      <circle cx={x} cy={top - fl} r={w * 3.4} fill={glow} />
      <rect x={x - w / 2} y={top} width={w} height={h} rx={w * 0.12} fill={wax} />
      <rect x={x + w * 0.16} y={top} width={w * 0.34} height={h} rx={w * 0.12} fill="#000" opacity={0.08} />
      <line x1={x} y1={top} x2={x} y2={top - fl * 0.45} stroke="#4a3320" strokeWidth={w * 0.08} />
      <path d={`M${f(x)},${f(top - fl * 1.9)} C${f(x + fl * 0.5)},${f(top - fl)} ${f(x + fl * 0.42)},${f(top - fl * 0.3)} ${f(x)},${f(top - fl * 0.25)} C${f(x - fl * 0.42)},${f(top - fl * 0.3)} ${f(x - fl * 0.5)},${f(top - fl)} ${f(x)},${f(top - fl * 1.9)} Z`} fill="#f39a2b" />
      <path d={`M${f(x)},${f(top - fl * 1.25)} C${f(x + fl * 0.24)},${f(top - fl * 0.75)} ${f(x + fl * 0.2)},${f(top - fl * 0.34)} ${f(x)},${f(top - fl * 0.32)} C${f(x - fl * 0.2)},${f(top - fl * 0.34)} ${f(x - fl * 0.24)},${f(top - fl * 0.75)} ${f(x)},${f(top - fl * 1.25)} Z`} fill="#ffe9a3" />
    </g>
  );
}

export const Glow = ({ id, colour, strength }: { id: string; colour: string; strength: number }) => (
  <defs>
    <radialGradient id={id}>
      <stop offset="0" stopColor={colour} stopOpacity={strength} />
      <stop offset="1" stopColor={colour} stopOpacity="0" />
    </radialGradient>
  </defs>
);

/** One six-armed flake, as a path to stroke. `kind` picks how its arms branch. */
export function flake(x: number, y: number, r: number, turn: number, kind: number): string {
  let d = "";
  for (let i = 0; i < 6; i++) {
    const a = ((turn + i * 60) * Math.PI) / 180;
    const at = (q: number, off = 0) => [x + Math.cos(a + off) * r * q, y + Math.sin(a + off) * r * q].map((n) => n.toFixed(2)).join(",");
    d += `M${x.toFixed(2)},${y.toFixed(2)} L${at(1)} `;
    for (const [from, to, off] of kind === 0 ? [[0.45, 0.72, 0.36], [0.7, 0.93, 0.22]] : [[0.32, 0.5, 0.5], [0.55, 0.82, 0.3]])
      d += `M${at(to, off)} L${at(from)} L${at(to, -off)} `;
    if (kind === 1) d += `M${at(0.32)} L${at(0.32, Math.PI / 3)} `;
  }
  return d;
}

/** Fir branches, baubles and holly in the top corners, presents and candles below, leaving the middle for the words. */
function evergreen(c: BgCtx) {
  const { area, u, pal, rng, uid } = c;
  const k = Math.min(u, area.w / 100, area.h / 100);
  const fir = tones(pal, FIR), balls = tones(pal, BAUBLES);
  const [red, gold, green, cream] = balls;
  const wood = tone(pal, "#8a5a33");
  const right = area.x + area.w, floor = area.y + area.h * 0.93;
  // [across from the corner, down from the top, length, turn]
  const twigs = [[-3, 2, 34, 1], [-2, 1, 31, 26], [2, -4, 26, 17], [0, 0, 36, 84], [-3, 4, 28, 60], [3, -2, 25, 43], [17, -4, 17, 12], [-4, 22, 17, 76]];
  const hung = [[9, 19, 4.3, 0], [21, 13, 3.3, 1], [4.5, 33, 2.9, 2], [28.5, 8.5, 2.4, 3]];
  const corner = (side: 1 | -1) => {
    const X = (dx: number) => (side === 1 ? area.x + dx * k : right - dx * k);
    return (
      <g key={side}>
        {twigs.map(([dx, dy, len, turn], i) => {
          const t = turn + between(rng, -4, 4);
          return <Twig key={i} x={X(dx)} y={area.y + dy * k} size={len * k} turn={side === 1 ? t : 180 - t} colours={fir} rng={rng} />;
        })}
        {hung.map(([dx, dy, r, i]) => {
          const fill = (i + (side === 1 ? 0 : 1)) % 4, y = area.y + dy * k;
          return (
            <g key={i}>
              <line x1={X(dx)} x2={X(dx)} y1={y - (r * 1.4 + 5) * k} y2={y - r * 1.4 * k} stroke={gold} strokeWidth={0.2 * k} />
              <Bauble x={X(dx)} y={y} r={r * k} fill={balls[fill]} trim={fill === 1 ? cream : gold} style={i % 3} />
            </g>
          );
        })}
        <Holly x={X(13)} y={area.y + 6 * k} size={14 * k} turn={side * 14} leaf={fir[1]} vein={fir[2]} berry={red} />
      </g>
    );
  };
  const bx = area.x;
  return (
    <g>
      <Glow id={`lit-${uid}`} colour={gold} strength={0.38} />
      {Array.from({ length: 26 }, (_, i) => {
        // snow down both sides, away from the words
        const x = i % 2 ? area.x + between(rng, 0.01, 0.13) * area.w : right - between(rng, 0.01, 0.13) * area.w;
        const y = area.y + between(rng, 0.3, 0.86) * area.h, r = between(rng, 0.7, 2) * k;
        return <path key={i} d={flake(x, y, r, between(rng, 0, 60), i % 2)} fill="none" stroke={gold} strokeOpacity={0.6} strokeWidth={0.16 * k} strokeLinecap="round" />;
      })}
      {corner(1)}
      {corner(-1)}
      <rect x={area.x} y={floor} width={area.w} height={area.y + area.h - floor} fill={wood} opacity={0.16} />
      <line x1={area.x} x2={right} y1={floor} y2={floor} stroke={wood} strokeOpacity={0.6} strokeWidth={0.35 * k} />
      {/* nothing reaches below the table's edge: the footer is written there */}
      <Candle x={bx + 31.5 * k} y={floor} w={3 * k} h={9 * k} wax={cream} glow={`url(#lit-${uid})`} />
      <Gift x={bx + 11 * k} y={floor} w={14 * k} h={13 * k} paper={red} ribbon={gold} />
      <Gift x={bx + 22.5 * k} y={floor} w={9.5 * k} h={7.5 * k} paper={green} ribbon={cream} />
      <Holly x={bx + 37.5 * k} y={floor - 1.7 * k} size={8 * k} turn={0} leaf={fir[1]} vein={fir[2]} berry={red} />
      <Candle x={right - 6 * k} y={floor} w={2.8 * k} h={8 * k} wax={red} glow={`url(#lit-${uid})`} />
      <Holly x={right - 12 * k} y={floor - 1.7 * k} size={8 * k} turn={0} leaf={fir[1]} vein={fir[2]} berry={red} />
    </g>
  );
}

/** Balls on ribbons of different lengths. Over a whole card they leave the middle to the words. */
function baubles(c: BgCtx) {
  const { area, u, pal, rng } = c;
  const balls = tones(pal, BAUBLES);
  const gold = balls[1], cream = balls[3];
  const set = c.mask === "none"
    ? [[0.05, 0.5, 6.4], [0.135, 0.27, 5], [0.225, 0.4, 3.6], [0.3, 0.17, 3.2], [0.7, 0.19, 3.4], [0.78, 0.36, 4], [0.87, 0.24, 5.2], [0.955, 0.55, 6]]
    : [[0.1, 0.3, 5], [0.24, 0.58, 7.5], [0.4, 0.24, 6], [0.55, 0.72, 5], [0.66, 0.42, 9], [0.84, 0.22, 5.5], [0.92, 0.66, 7]];
  const shift = Math.floor(rng() * 4);
  return (
    <g>
      {Array.from({ length: 34 }, (_, i) => (
        <path key={`f${i}`} d={flake(area.x + rng() * area.w, area.y + rng() * area.h, between(rng, 0.8, 2.6) * u, between(rng, 0, 60), i % 2)} fill="none" stroke={gold} strokeOpacity={between(rng, 0.3, 0.6)} strokeWidth={0.18 * u} strokeLinecap="round" />
      ))}
      {set.map(([sx, sy, size], i) => {
        const x = area.x + area.w * sx, y = area.y + area.h * (sy + between(rng, -0.04, 0.04)), r = size * u;
        const fill = (i + shift) % 4, trim = fill === 1 ? cream : gold, top = y - r * 1.45;
        return (
          <g key={i}>
            <line x1={x} x2={x} y1={area.y} y2={top} stroke={gold} strokeWidth={0.28 * u} />
            {[-1, 1].map((d) => <path key={d} d={`M${f(x)},${f(top)} c${f(d * r * 0.15)},${f(-r * 0.5)} ${f(d * r * 0.75)},${f(-r * 0.45)} ${f(d * r * 0.6)},${f(-r * 0.1)} c${f(-d * r * 0.1)},${f(r * 0.18)} ${f(-d * r * 0.4)},${f(r * 0.14)} ${f(-d * r * 0.6)},${f(r * 0.1)} Z`} fill={trim} />)}
            <Bauble x={x} y={y} r={r} fill={balls[fill]} trim={trim} style={i % 3} />
          </g>
        );
      })}
    </g>
  );
}

/** A decorated tree standing on x, y; h is its height with the star. */
function Tree({ x, y, h, c, glow }: { x: number; y: number; h: number; c: BgCtx; glow: string }) {
  const { pal, rng } = c;
  const fir = tones(pal, FIR), balls = tones(pal, [RED, GOLD, CREAM, "#3f8fc4"]);
  const s = h / 120;
  // [top, foot, half width] of each tier, drawn from the lowest up
  const tiers = [[-66, -10, 40], [-84, -36, 31], [-100, -60, 21.5]];
  const half = (yy: number) => ((yy + 104) / 94) * 36;
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${s.toFixed(3)})`}>
      <rect x={-5} y={-12} width={10} height={12} fill={tone(pal, "#6b4a2a")} />
      {tiers.map(([top, foot, w], i) => {
        const n = 6, step = (w * 2) / n;
        let d = `M0,${top} C${f(w * 0.2)},${f(top + (foot - top) * 0.5)} ${f(w * 0.6)},${f(foot - 8)} ${w},${foot} `;
        for (let j = 0; j < n; j++) d += `q${f(-step / 2)},7 ${f(-step)},0 `;
        d += `C${f(-w * 0.6)},${f(foot - 8)} ${f(-w * 0.2)},${f(top + (foot - top) * 0.5)} 0,${top} Z`;
        return (
          <g key={i}>
            <path d={d} fill={fir[i === 0 ? 0 : 1]} stroke={fir[0]} strokeWidth={0.8} />
            <path d={`M${f(-w * 0.72)},${f(foot - 5)} Q0,${f(foot + 5)} ${f(w * 0.72)},${f(foot - 9)}`} fill="none" stroke={balls[1]} strokeWidth={1.3} strokeDasharray="0.2 2.8" strokeLinecap="round" />
          </g>
        );
      })}
      {Array.from({ length: 17 }, (_, i) => {
        const yy = -84 + (i / 16) * 70, xx = half(yy) * 0.74 * Math.sin(i * 2.4 + between(rng, -0.3, 0.3));
        return (
          <g key={i}>
            <circle cx={xx} cy={yy} r={7} fill={glow} />
            <circle cx={xx} cy={yy} r={i % 3 ? 2 : 3} fill={balls[i % 4]} />
          </g>
        );
      })}
      <circle cy={-108} r={20} fill={glow} />
      <path d={`M${Array.from({ length: 10 }, (_, i) => { const a = (i * 36 - 90) * (Math.PI / 180), r = i % 2 ? 4 : 9.5; return `${f(Math.cos(a) * r)},${f(-108 + Math.sin(a) * r)}`; }).join(" L")} Z`} fill={balls[1]} />
    </g>
  );
}

/** A lit tree with presents: one large, or one at each side of centred words. */
function tree(c: BgCtx) {
  const { area, u, pal, rng, uid } = c;
  const [red, gold, green, cream] = tones(pal, BAUBLES);
  const glow = `url(#lit-${uid})`;
  const centred = c.mask === "none";
  const k = Math.min(u, area.w / 100, area.h / 100);
  const floor = area.y + area.h * 0.9;
  const out: ReactNode[] = [];
  if (centred) {
    const l = area.x + 13 * k, r = area.x + area.w - 13 * k;
    out.push(
      <Tree key="l" x={l} y={floor} h={50 * k} c={c} glow={glow} />,
      <Tree key="r" x={r} y={floor} h={42 * k} c={c} glow={glow} />,
      <Gift key="g1" x={l + 13 * k} y={floor} w={8 * k} h={7 * k} paper={red} ribbon={gold} />,
      <Gift key="g2" x={r - 11 * k} y={floor} w={6.5 * k} h={5 * k} paper={gold} ribbon={red} />
    );
  } else {
    const x = area.x + area.w * 0.54;
    out.push(
      <Tree key="t" x={x} y={floor} h={Math.min(area.h * 0.78, 92 * k)} c={c} glow={glow} />,
      <Gift key="g1" x={x - 19 * k} y={floor + 1.5 * k} w={13 * k} h={11 * k} paper={red} ribbon={gold} />,
      <Gift key="g2" x={x + 16 * k} y={floor + 1.5 * k} w={11 * k} h={14 * k} paper={gold} ribbon={red} />,
      <Gift key="g3" x={x + 27 * k} y={floor + 1.5 * k} w={9 * k} h={7 * k} paper={green} ribbon={cream} />
    );
  }
  return (
    <g>
      <Glow id={`lit-${uid}`} colour={gold} strength={0.55} />
      {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={area.x + rng() * area.w} cy={area.y + rng() * area.h * 0.88} r={between(rng, 0.15, 0.5) * u} fill={isDark(pal.base) ? "#ffffff" : gold} opacity={between(rng, 0.3, 0.8)} />)}
      <ellipse cx={area.x + area.w / 2} cy={floor + 1.5 * k} rx={area.w * 0.62} ry={3 * k} fill={gold} opacity={0.14} />
      {out}
    </g>
  );
}

/** Snowy hills with pines and lit houses under falling snow. */
function village(c: BgCtx) {
  const { area, u, pal, rng, uid } = c;
  const dark = isDark(pal.base);
  // close to the card's own colour at the foot, so the footer reads over it
  const snow = dark ? "#dceaf7" : "#7fa3c7";
  const hill = [0.34, 0.22, 0.12].map((t) => mix(pal.base, snow, t));
  const cap = dark ? mix(snow, "#ffffff", 0.6) : "#ffffff";
  const gold = tone(pal, "#f4bf4f"), glow = `url(#lit-${uid})`;
  const [pine, pineLit] = [mix(FIR[0], pal.base, 0.25), mix(FIR[1], pal.base, 0.15)];
  const roofs = tones(pal, ["#a3262e", "#7c4a2c", "#35607f"]);
  const right = area.x + area.w, foot = area.y + area.h;
  const ridge = (base: number, a: number, phase: number) => (x: number) =>
    foot - base * u + Math.sin(((x - area.x) / area.w) * Math.PI * 2 * 1.15 + phase) * a * u;
  const ridges = [ridge(31, 3.4, 0.6), ridge(22, 3, 2.7), ridge(13, 1.8, 4.6)];
  const land = (r: (x: number) => number) => {
    const n = 24;
    return `M${f(area.x)},${f(foot)} ${Array.from({ length: n + 1 }, (_, i) => { const x = area.x + (area.w * i) / n; return `L${f(x)},${f(r(x))}`; }).join(" ")} L${f(right)},${f(foot)} Z`;
  };
  const fir = (x: number, y: number, h: number, key: string) => (
    <g key={key} transform={`translate(${f(x)} ${f(y)}) scale(${(h / 60).toFixed(3)})`}>
      <rect x={-2.4} y={-8} width={4.8} height={10} fill={mix("#5b3b22", pal.base, 0.2)} />
      {[[-32, -6, 19], [-46, -21, 15], [-60, -36, 11]].map(([t, b, w], i) => (
        <g key={i}>
          <path d={`M0,${t} L${w},${b} Q0,${b + 5} ${-w},${b} Z`} fill={i % 2 ? pineLit : pine} />
          <path d={`M0,${t} L${f(w * 0.55)},${f(t + (b - t) * 0.55)} Q${f(w * 0.24)},${f(t + (b - t) * 0.42)} 0,${f(t + (b - t) * 0.6)} Q${f(-w * 0.24)},${f(t + (b - t) * 0.42)} ${f(-w * 0.55)},${f(t + (b - t) * 0.55)} Z`} fill={cap} />
        </g>
      ))}
    </g>
  );
  const house = (x: number, y: number, w: number, roof: string, key: string) => (
    <g key={key} transform={`translate(${f(x)} ${f(y)}) scale(${(w / 40).toFixed(3)})`}>
      <circle cy={-12} r={34} fill={glow} />
      <rect x={9} y={-46} width={6} height={14} fill={mix(roof, "#000000", 0.25)} />
      <rect x={8} y={-48} width={8} height={3.4} rx={1.6} fill={cap} />
      <rect x={-17} y={-24} width={34} height={26} fill={mix("#e9d3ae", pal.base, dark ? 0.3 : 0.05)} />
      <path d="M-22,-22 L0,-43 L22,-22 Z" fill={roof} />
      <path d="M-23,-21 L0,-44 L23,-21 Q18,-19 15,-24 Q10,-24 9,-30 Q4,-31 0,-36 Q-5,-31 -9,-30 Q-11,-24 -15,-24 Q-18,-19 -23,-21 Z" fill={cap} />
      {[-11, 4].map((wx) => (
        <g key={wx}>
          <rect x={wx} y={-18} width={7} height={8} fill={gold} />
          <path d={`M${wx + 3.5},-18 V-10 M${wx},-14 H${wx + 7}`} stroke={roof} strokeWidth={0.9} />
        </g>
      ))}
      <rect x={-3} y={-9} width={6.4} height={11} rx={1} fill={roof} />
    </g>
  );
  const X = (t: number) => area.x + area.w * t;
  const firs = (row: number, spots: number[], from: number, to: number) => spots.map((t, i) => { const x = X(t + between(rng, -0.012, 0.012)); return fir(x, ridges[row](x) + 1.2 * u, between(rng, from, to) * u, `t${row}${i}`); });
  // over a whole card the lit houses keep left: a greeting's sign-off is written on the right
  const houses = c.mask === "none" ? [[0.16, 9, 0], [0.26, 7.5, 1], [0.35, 8, 2]] : [[0.2, 9, 0], [0.31, 7.5, 1], [0.79, 9, 2], [0.88, 7.5, 0]];
  const moonX = X(0.86), moonY = area.y + area.h * 0.17;
  return (
    <g>
      <Glow id={`lit-${uid}`} colour={gold} strength={dark ? 0.42 : 0.25} />
      <circle cx={moonX} cy={moonY} r={11 * u} fill={glow} />
      <circle cx={moonX} cy={moonY} r={4.6 * u} fill={mix("#fbf0cf", pal.base, dark ? 0.05 : 0)} stroke={gold} strokeOpacity={dark ? 0 : 0.6} strokeWidth={0.25 * u} />
      <path d={land(ridges[0])} fill={hill[0]} />
      {firs(0, [0.03, 0.1, 0.33, 0.62, 0.7, 0.97], 9, 14)}
      <path d={land(ridges[1])} fill={hill[1]} />
      {houses.map(([t, w, i]) => house(X(t), ridges[1](X(t)) + 0.8 * u, w * u, roofs[i], `h${t}`))}
      {firs(1, [0.13, 0.42, 0.55, 0.71, 0.95], 10, 15)}
      <path d={land(ridges[2])} fill={hill[2]} />
      {firs(2, [0.04, 0.965], 20, 25)}
      {Array.from({ length: 120 }, (_, i) => <circle key={i} cx={area.x + rng() * area.w} cy={area.y + rng() * area.h * 0.9} r={between(rng, 0.15, 0.62) * u} fill={dark ? "#ffffff" : snow} opacity={between(rng, 0.35, 0.9)} />)}
    </g>
  );
}

export const theme = { category: SEASONAL, group: "Christmas", dense: true, palette: "evergreen", keywords: ["xmas", "merry christmas", "season's greetings", "happy holidays", "noel", "winter", "greeting"] };
const defs: BackgroundDef[] = [
  { id: "christmas-frame", name: "Evergreen frame", hint: "Fir, baubles and presents, clear middle", render: evergreen, ...theme, frames: true, palette: "christmas-cream", keywords: [...theme.keywords, "holly", "candle", "gift"] },
  { id: "christmas-baubles", name: "Hanging baubles", hint: "Glass balls on gold ribbons", render: baubles, ...theme, keywords: [...theme.keywords, "ornaments"] },
  { id: "christmas-tree", name: "Christmas tree", hint: "A lit tree with presents", render: tree, ...theme, keywords: [...theme.keywords, "gift", "star"] },
  // its snow stays near the card's own colour, so no strips are cleared
  { id: "christmas-village", name: "Snowy village", hint: "Lit houses under falling snow", render: village, ...theme, dense: false, palette: "winter-night", keywords: [...theme.keywords, "snow", "houses"] },
];
export default defs;
