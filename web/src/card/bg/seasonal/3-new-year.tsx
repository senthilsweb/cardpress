import type { ReactNode } from "react";
import type { BackgroundDef, BgCtx } from "../../bgkit";
import { ink } from "../../bgkit";
import { isDark, mix } from "@/lib/color";
import { between, pick } from "@/lib/rng";
import { f, SEASONAL, tones } from "./_kit";

const PARTY = ["#e0a91b", "#e0457b", "#2b9de0", "#17a673", "#8b5cf6", "#f26430"];

function burst(c: BgCtx, x: number, y: number, r: number, colour: string, key: string): ReactNode {
  const { u, rng } = c;
  const n = 18 + Math.floor(rng() * 10);
  return (
    <g key={key} stroke={colour} fill={colour} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + rng() * 0.12;
        const from = r * between(rng, 0.25, 0.45), to = r * between(rng, 0.75, 1);
        const cos = Math.cos(a), sin = Math.sin(a);
        return (
          <g key={i}>
            <line x1={x + cos * from} y1={y + sin * from} x2={x + cos * to} y2={y + sin * to} strokeWidth={0.35 * u} />
            <circle cx={x + cos * (to + 1.6 * u)} cy={y + sin * (to + 1.6 * u)} r={0.5 * u} stroke="none" />
          </g>
        );
      })}
      <circle cx={x} cy={y} r={r * 0.09} stroke="none" />
    </g>
  );
}

function stars(c: BgCtx, n: number, colour: string) {
  const { area, u, rng } = c;
  return Array.from({ length: n }, (_, i) => (
    <circle key={`s${i}`} cx={area.x + rng() * area.w} cy={area.y + rng() * area.h} r={between(rng, 0.12, 0.45) * u} fill={colour} opacity={between(rng, 0.25, 0.75)} />
  ));
}

function fireworks(c: BgCtx) {
  const { area, u, pal, rng } = c;
  const col = tones(pal, PARTY);
  const spots = [[0.62, 0.34, 25], [0.26, 0.2, 14], [0.86, 0.7, 17], [0.32, 0.68, 19], [0.9, 0.14, 10]];
  const shift = Math.floor(rng() * col.length);
  return (
    <g>
      {stars(c, 60, col[0])}
      {spots.map(([sx, sy, r], i) => {
        const x = area.x + area.w * (sx + between(rng, -0.06, 0.06)), y = area.y + area.h * (sy + between(rng, -0.06, 0.06));
        const colour = col[(i + shift) % col.length];
        return (
          <g key={i}>
            <path d={`M${f(x - 5 * u)} ${f(area.y + area.h)} Q${f(x - 4 * u)} ${f((y + area.y + area.h) / 2)} ${f(x)} ${f(y + r * u * 0.3)}`} fill="none" stroke={colour} strokeOpacity={0.35} strokeWidth={0.25 * u} strokeDasharray={`${0.6 * u} ${1.1 * u}`} />
            {burst(c, x, y, r * u, colour, "b")}
          </g>
        );
      })}
    </g>
  );
}

function confetti(c: BgCtx) {
  const { area, u, pal, rng } = c;
  const col = tones(pal, PARTY);
  return (
    <g>
      {Array.from({ length: 7 }, (_, i) => {
        const x = area.x + area.w * ((i + 0.5) / 7);
        const len = area.h * between(rng, 0.35, 0.75);
        const s = 3.2 * u;
        let d = `M${f(x)} ${f(area.y)}`;
        for (let k = 0; k * 6 * u < len; k++) d += ` q${f(k % 2 ? -s : s)} ${f(3 * u)} 0 ${f(6 * u)}`;
        return <path key={`r${i}`} d={d} fill="none" stroke={col[i % col.length]} strokeWidth={0.7 * u} strokeLinecap="round" />;
      })}
      {Array.from({ length: 130 }, (_, i) => {
        const x = area.x + rng() * area.w, y = area.y + rng() * area.h;
        const colour = pick(rng, col), r = between(rng, -90, 90);
        if (i % 4 === 0) return <circle key={i} cx={x} cy={y} r={between(rng, 0.45, 0.95) * u} fill={colour} />;
        if (i % 9 === 0) return <path key={i} transform={`translate(${f(x)} ${f(y)}) rotate(${f(r)})`} d={`M0,${f(-1.5 * u)} L${f(1.4 * u)},${f(1.1 * u)} L${f(-1.4 * u)},${f(1.1 * u)} Z`} fill={colour} />;
        return <rect key={i} x={x} y={y} width={between(rng, 1.4, 3) * u} height={between(rng, 0.6, 1.1) * u} rx={0.2 * u} fill={colour} transform={`rotate(${f(r)} ${f(x)} ${f(y)})`} />;
      })}
    </g>
  );
}

function clock(c: BgCtx) {
  const { area, u, pal, rng } = c;
  const [gold, pink, blue] = tones(pal, PARTY);
  const cx = area.x + area.w * 0.56, cy = area.y + area.h * 0.52;
  const R = Math.min(area.w, area.h) * 0.34;
  const hand = (deg: number, len: number, w: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return <line x1={cx} y1={cy} x2={cx + Math.cos(a) * len} y2={cy + Math.sin(a) * len} stroke={gold} strokeWidth={w} strokeLinecap="round" />;
  };
  return (
    <g>
      {stars(c, 80, gold)}
      {burst(c, area.x + area.w * between(rng, 0.14, 0.24), area.y + area.h * 0.2, 11 * u, pink, "a")}
      {burst(c, area.x + area.w * between(rng, 0.84, 0.92), area.y + area.h * 0.8, 13 * u, blue, "b")}
      <circle cx={cx} cy={cy} r={R * 1.18} fill="none" stroke={gold} strokeOpacity={0.35} strokeWidth={0.3 * u} strokeDasharray={`${0.4 * u} ${1.6 * u}`} />
      <circle cx={cx} cy={cy} r={R} fill={pal.base} stroke={gold} strokeWidth={0.9 * u} />
      <circle cx={cx} cy={cy} r={R * 0.9} fill="none" stroke={ink(pal, 0.2)} strokeWidth={0.2 * u} />
      {Array.from({ length: 60 }, (_, i) => {
        const a = (i / 60) * Math.PI * 2, hour = i % 5 === 0;
        const r0 = R * (hour ? 0.74 : 0.83);
        return <line key={i} x1={cx + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={cx + Math.cos(a) * R * 0.86} y2={cy + Math.sin(a) * R * 0.86} stroke={hour ? gold : ink(pal, 0.45)} strokeWidth={(hour ? 0.6 : 0.2) * u} strokeLinecap="round" />;
      })}
      {hand(-14, R * 0.5, 1.2 * u)}
      {hand(-3, R * 0.72, 0.7 * u)}
      <circle cx={cx} cy={cy} r={1.2 * u} fill={gold} />
    </g>
  );
}

/** A balloon with its string; x,y is the middle of the balloon, r its half width. */
function balloon(c: BgCtx, x: number, y: number, r: number, colour: string, tail: number, key: string): ReactNode {
  const s = r / 20, sway = between(c.rng, -9, 9);
  return (
    <g key={key} transform={`translate(${f(x)} ${f(y)}) scale(${s.toFixed(3)})`}>
      <path d={`M0,28 q${f(sway)},${f(tail / s / 3)} 0,${f((tail / s) * 0.55)} t0,${f((tail / s) * 0.45)}`} fill="none" stroke={ink(c.pal, 0.4)} strokeWidth={0.2 * c.u / s} />
      <path d="M0,25 C-13,17 -20,8 -20,-4 A20,21 0 0 1 20,-4 C20,8 13,17 0,25 Z" fill={colour} />
      <path d="M0,24 L-3.6,29.5 H3.6 Z" fill={colour} />
      <path d="M0,25 C13,17 20,8 20,-4 A20,21 0 0 0 14,-18.6 C18,-2 12,14 0,25 Z" fill="#000" opacity={0.12} />
      <ellipse cx={-8.5} cy={-12} rx={3.4} ry={6} fill="#fff" opacity={0.5} transform="rotate(28 -8.5 -12)" />
    </g>
  );
}

const GILT = ["#dca62f", "#f1d58a", "#b98524", "#f4ead2"];

/** Balloons rising over confetti. Over a whole card they keep to its sides. */
function balloons(c: BgCtx) {
  const { area, u, pal, rng } = c;
  const col = tones(pal, ["#dca62f", "#3c5f9e", "#f1d58a", "#c2476b", "#8e9bb3"]);
  const set = c.mask === "none"
    ? [[0.3, 0.13, 4], [0.7, 0.12, 4], [0.21, 0.36, 5], [0.8, 0.32, 5.5], [0.13, 0.17, 7], [0.89, 0.14, 7], [0.045, 0.42, 8], [0.96, 0.44, 8], [0.12, 0.66, 6], [0.89, 0.7, 6]]
    : [[0.16, 0.24, 6], [0.9, 0.2, 6.5], [0.34, 0.5, 8.5], [0.2, 0.72, 6], [0.52, 0.22, 9.5], [0.84, 0.56, 9], [0.62, 0.62, 12]];
  const shift = Math.floor(rng() * col.length);
  return (
    <g>
      {Array.from({ length: 110 }, (_, i) => {
        const x = area.x + rng() * area.w, y = area.y + rng() * area.h, fill = pick(rng, col), o = between(rng, 0.5, 0.95);
        if (i % 3) return <circle key={i} cx={x} cy={y} r={between(rng, 0.2, 0.6) * u} fill={fill} opacity={o} />;
        return <rect key={i} x={x} y={y} width={1.7 * u} height={0.6 * u} rx={0.2 * u} fill={fill} opacity={o} transform={`rotate(${f(between(rng, -90, 90))} ${f(x)} ${f(y)})`} />;
      })}
      {set.map(([sx, sy, r], i) => balloon(c, area.x + area.w * (sx + between(rng, -0.01, 0.01)), area.y + area.h * (sy + between(rng, -0.03, 0.03)), r * u, col[(i + shift) % col.length], r * 3.2 * u, `b${i}`))}
    </g>
  );
}

/** Fireworks over a city at midnight. */
function skyline(c: BgCtx) {
  const { area, u, pal, rng } = c;
  const col = tones(pal, PARTY), gold = col[0], dark = isDark(pal.base);
  const foot = area.y + area.h;
  const centred = c.mask === "none";
  const spots = centred ? [[0.12, 0.2, 13], [0.88, 0.17, 14], [0.27, 0.11, 7], [0.73, 0.33, 7], [0.06, 0.47, 8], [0.95, 0.48, 8]] : [[0.6, 0.27, 20], [0.24, 0.2, 11], [0.88, 0.17, 10], [0.3, 0.48, 9], [0.88, 0.46, 8]];
  const shift = Math.floor(rng() * col.length);
  const row = (tone: string, low: number, high: number, lit: boolean, key: string) => {
    const out: ReactNode[] = [];
    for (let x = area.x - 2 * u, i = 0; x < area.x + area.w; i++) {
      const w = between(rng, 5.5, 10) * u, h = between(rng, low, high) * u, top = foot - h, kind = Math.floor(rng() * 4), mid = x + w / 2;
      out.push(
        <g key={`${key}${i}`} fill={tone}>
          <rect x={x} y={top} width={w + 0.3 * u} height={h} />
          {kind === 0 && <path d={`M${f(x)},${f(top)} L${f(mid)},${f(top - 4 * u)} L${f(x + w)},${f(top)} Z`} />}
          {kind === 1 && <rect x={x + w * 0.22} y={top - 2.4 * u} width={w * 0.56} height={2.6 * u} />}
          {kind === 1 && <rect x={mid - 0.2 * u} y={top - 7 * u} width={0.4 * u} height={5 * u} />}
          {kind === 2 && <path d={`M${f(x + w * 0.1)},${f(top + 0.1 * u)} A${f(w * 0.4)},${f(w * 0.4)} 0 0 1 ${f(x + w * 0.9)},${f(top + 0.1 * u)} Z`} />}
        </g>
      );
      if (lit) {
        const nx = Math.max(2, Math.round(w / (2.3 * u))), gap = w / nx;
        // no windows near the foot: the footer is written there
        for (let wy = top + 1.8 * u; wy < foot - 8.5 * u; wy += 2.6 * u)
          for (let j = 0; j < nx; j++)
            if (rng() < 0.55) out.push(<rect key={`${key}${i}-${j}-${f(wy)}`} x={x + gap * (j + 0.5) - 0.42 * u} y={wy} width={0.84 * u} height={1.2 * u} fill={gold} opacity={between(rng, 0.45, 1)} />);
      }
      x += w;
    }
    return out;
  };
  return (
    <g>
      {stars(c, 70, gold)}
      {spots.map(([sx, sy, r], i) => burst(c, area.x + area.w * (sx + between(rng, -0.015, 0.015)), area.y + area.h * (sy + between(rng, -0.03, 0.03)), r * u, col[(i + shift) % col.length], `f${i}`))}
      {row(mix(pal.base, pal.text, dark ? 0.2 : 0.16), 18, 33, false, "a")}
      {row(mix(pal.base, dark ? pal.text : pal.accent, dark ? 0.09 : 0.3), 12, 24, true, "b")}
    </g>
  );
}

/** A champagne flute 100 units tall standing on x,y, leaning by `turn`. */
function Flute({ x, y, s, turn, glass, wine, foam }: { x: number; y: number; s: number; turn: number; glass: string; wine: string; foam: string }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${turn}) scale(${s.toFixed(3)})`}>
      <path d="M-10.6,-84 C-10.6,-62 -9,-46 0,-41 C9,-46 10.6,-62 10.6,-84 Z" fill={wine} />
      <path d="M-10.6,-84 Q0,-80.5 10.6,-84 Q0,-88 -10.6,-84 Z" fill={foam} />
      <path d="M-10,-100 C-11.6,-70 -11,-46 0,-40 C11,-46 11.6,-70 10,-100 M0,-40 V-3" fill="none" stroke={glass} strokeWidth={1.7} strokeLinecap="round" />
      <ellipse cy={-100} rx={10} ry={2} fill="none" stroke={glass} strokeWidth={1.3} />
      <path d="M-13,0 Q0,-6 13,0 Z" fill={glass} />
      {[[-3, -52], [2.6, -58], [-4.6, -66], [4.6, -70], [-0.6, -75], [0.4, -49]].map(([bx, by]) => <circle key={by} cx={bx} cy={by} r={1.1} fill={foam} />)}
      <path d="M-6.8,-94 C-7.6,-76 -7,-62 -4.6,-53" fill="none" stroke="#fff" strokeOpacity={0.6} strokeWidth={1.4} strokeLinecap="round" />
    </g>
  );
}

/** Gold balloons and streamers in the top corners and a toast below, leaving the middle for the words. */
function toast(c: BgCtx) {
  const { area, u, pal, rng } = c;
  const k = Math.min(u, area.w / 100, area.h / 100);
  const gilt = tones(pal, GILT), gold = gilt[0];
  const right = area.x + area.w, floor = area.y + area.h * 0.93;
  const X = (side: 1 | -1, dx: number) => (side === 1 ? area.x + dx * k : right - dx * k);
  const curl = (x: number, len: number, colour: string, key: string) => {
    let d = `M${f(x)} ${f(area.y)}`;
    for (let i = 0; i * 4 * k < len; i++) d += ` q${f((i % 2 ? -1 : 1) * 2.3 * k)} ${f(2 * k)} 0 ${f(4 * k)}`;
    return <path key={key} d={d} fill="none" stroke={colour} strokeWidth={0.55 * k} strokeLinecap="round" />;
  };
  // [across from the corner, down from the top, half width, colour]
  const bunch = [[29, 3, 3.6, 1], [22, 8, 4.4, 2], [1.5, 30, 4.4, 1], [13, 5, 6.4, 0], [4, 14, 7, 2], [13.5, 17.5, 4.6, 3]];
  const corner = (side: 1 | -1) => (
    <g key={side}>
      {[[34, 9], [26, 18], [18, 24], [7.5, 42]].map(([dx, len], i) => curl(X(side, dx), (len + between(rng, -3, 3)) * k, gilt[i % 3], `s${i}`))}
      {bunch.map(([dx, dy, r, i]) => balloon(c, X(side, dx + between(rng, -0.6, 0.6)), area.y + (dy + between(rng, -0.6, 0.6)) * k, r * k, gilt[side === 1 ? i : (i + 1) % 4], r * 1.3 * k, `b${dx}`))}
    </g>
  );
  const star = (x: number, y: number, r: number, key: string) => <path key={key} d={`M${f(x)},${f(y - r)} Q${f(x)},${f(y)} ${f(x + r)},${f(y)} Q${f(x)},${f(y)} ${f(x)},${f(y + r)} Q${f(x)},${f(y)} ${f(x - r)},${f(y)} Q${f(x)},${f(y)} ${f(x)},${f(y - r)} Z`} fill={gold} />;
  const glass = mix(gold, pal.text, 0.25);
  const gx = area.x + 17 * k;
  return (
    <g>
      {Array.from({ length: 64 }, (_, i) => {
        // confetti down both sides, away from the words
        const reach = between(rng, 0, 0.15) * area.w, x = i % 2 ? area.x + reach : right - reach, y = area.y + between(rng, 0.25, 0.9) * area.h, fill = pick(rng, gilt);
        if (i % 3 === 0) return <rect key={i} x={x} y={y} width={1.6 * k} height={0.55 * k} rx={0.15 * k} fill={fill} transform={`rotate(${f(between(rng, -90, 90))} ${f(x)} ${f(y)})`} />;
        return <circle key={i} cx={x} cy={y} r={between(rng, 0.2, 0.55) * k} fill={fill} />;
      })}
      {corner(1)}
      {corner(-1)}
      <rect x={area.x} y={floor} width={area.w} height={area.y + area.h - floor} fill={gold} opacity={0.14} />
      <line x1={area.x} x2={right} y1={floor} y2={floor} stroke={gold} strokeOpacity={0.7} strokeWidth={0.35 * k} />
      {/* nothing reaches below the table's edge: the footer is written there */}
      <Flute x={gx - 6.4 * k} y={floor - 0.8 * k} s={0.27 * k} turn={9} glass={glass} wine={gilt[1]} foam={gilt[3]} />
      <Flute x={gx + 6.4 * k} y={floor - 0.8 * k} s={0.27 * k} turn={-9} glass={glass} wine={gilt[1]} foam={gilt[3]} />
      {star(gx, floor - 32 * k, 3 * k, "a")}
      {star(gx - 5 * k, floor - 35 * k, 1.5 * k, "b")}
      {star(gx + 5.4 * k, floor - 34.5 * k, 1.8 * k, "c")}
      {star(right - 8 * k, floor - 9 * k, 2.8 * k, "d")}
      {star(right - 14 * k, floor - 4.5 * k, 1.7 * k, "e")}
      {star(right - 4 * k, floor - 3.6 * k, 1.4 * k, "g")}
    </g>
  );
}

const theme = { category: SEASONAL, group: "New Year", dense: true, palette: "midnight-gold", keywords: ["happy new year", "celebration", "party", "greeting"] };
const defs: BackgroundDef[] = [
  { id: "newyear-toast", name: "Champagne toast", hint: "Gold balloons and glasses, clear middle", render: toast, ...theme, frames: true, palette: "champagne", keywords: [...theme.keywords, "cheers", "balloons", "gold"] },
  { id: "newyear-fireworks", name: "Fireworks", hint: "Bursts in the night sky", render: fireworks, ...theme },
  { id: "newyear-confetti", name: "Confetti", hint: "Streamers and confetti", render: confetti, ...theme },
  { id: "newyear-clock", name: "Midnight clock", hint: "Counting down to twelve", render: clock, ...theme },
  // the buildings stay near the card's own colour at the foot, so no strips are cleared
  { id: "newyear-skyline", name: "City skyline", hint: "Fireworks over the city", render: skyline, ...theme, dense: false, keywords: [...theme.keywords, "fireworks", "night"] },
  { id: "newyear-balloons", name: "Balloons", hint: "Balloons and confetti", render: balloons, ...theme },
];
export default defs;
