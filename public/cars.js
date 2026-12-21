// The garage: every car you can buy, drawn from behind (third person, like you're the driver looking ahead).
// Prices run from a free starter to an absurdly expensive monster tractor. Art is inline SVG, no image files.

export const CARS = [
  { id: "rusty", name: "Rusty Hatchback", price: 0, level: "alien", pieces: 2, blurb: "Gets you there. Mostly.", shape: "hatch", color: "#a9733c", rust: true },
  { id: "commuter", name: "Commuter", price: 350, level: "alien", pieces: 2, blurb: "Sensible. Dull. Reliable.", shape: "sedan", color: "#4f8fd9" },
  { id: "zippy", name: "Little Zippy", price: 800, level: "alien", pieces: 3, blurb: "Tiny, but it has attitude.", shape: "hatch", color: "#7ccf3a", light: "round" },
  { id: "wagon", name: "Family Wagon", price: 1500, level: "alien", pieces: 3, blurb: "Room for the kids and the dog.", shape: "wagon", color: "#2a9d8f" },
  { id: "pickup", name: "Work Pickup", price: 3000, level: "stranger", pieces: 3, blurb: "Hauls anything. Judges nothing.", shape: "pickup", color: "#c0392b" },
  { id: "coupe", name: "Street Coupe", price: 6500, level: "stranger", pieces: 3, blurb: "Two doors, zero regrets.", shape: "coupe", color: "#f08a24", spoiler: "lip" },
  { id: "muscle", name: "Muscle Machine", price: 14000, level: "stranger", pieces: 4, blurb: "You can hear it from three blocks away.", shape: "muscle", color: "#1f3b73", stripes: "#f4f4f4", exhaust: 2 },
  { id: "rally", name: "Rally Beast", price: 28000, level: "stranger", pieces: 5, blurb: "Mud is just a suggestion.", shape: "rally", color: "#f1f1f1", accent: "#2e6fe0", spoiler: "wing" },
  { id: "luxe", name: "Luxe Sedan", price: 55000, level: "neighbor", pieces: 4, blurb: "Leather seats. Quiet confidence.", shape: "lux", color: "#1c1d23", light: "bar" },
  { id: "sports", name: "Sports Car", price: 110000, level: "neighbor", pieces: 5, blurb: "Low, loud and a little smug.", shape: "sports", color: "#d7263d", spoiler: "wing", exhaust: 2 },
  { id: "super", name: "Supercar", price: 280000, level: "neighbor", pieces: 5, blurb: "Doors that open upward. Obviously.", shape: "super", color: "#ffd23f", spoiler: "wing", exhaust: 2, light: "led" },
  { id: "hyper", name: "Hypercar", price: 1200000, level: "joe", pieces: 5, blurb: "More horsepower than a stable of horses.", shape: "hyper", color: "#7a3cff", spoiler: "bigwing", exhaust: 4, light: "led", neon: "#7df9ff" },
  { id: "rocket", name: "Rocket Car", price: 6500000, level: "joe", pieces: 6, blurb: "Technically a missile with seats.", shape: "rocket", color: "#c9d1dc", accent: "#e8453c" },
  { id: "gold", name: "Golden Phantom", price: 30000000, level: "joe", pieces: 6, blurb: "Solid gold. Do not park in the rain.", shape: "super", color: "#ffcf40", gold: true, spoiler: "wing", exhaust: 4, light: "led" },
  { id: "hover", name: "Hover Car", price: 150000000, level: "johndoe", pieces: 6, blurb: "Roads are for people who can't float.", shape: "hover", color: "#e9fbff", neon: "#38f0ff" },
  { id: "tractor", name: "Big Green Tractor", price: 1000000000, level: "johndoe", pieces: 7, blurb: "Plows through the competition.", shape: "tractor", color: "#2f8f3a", accent: "#f4f4f2" },
  { id: "monster", name: "Midnight Monster Tractor", price: 5000000000, level: "johndoe", pieces: 8, blurb: "No bonus. Own it, then pull off 10 perfect games to move to the next planet.", shape: "monster", color: "#1f2329", accent: "#d9a520" },
];
// Cars are sorted into the five answer levels. Alien holds the cheap starters, John Doe the most expensive cars.
// `pieces` is how many puzzle pieces of that level unlock the car without paying (cheaper cars need fewer).
export const LEVEL_ORDER = ["johndoe", "joe", "neighbor", "stranger", "alien"];
export const carsOfLevel = (level) => CARS.filter((c) => c.level === level);
// Mystery box odds (percent): the pricier the level's cars, the rarer its puzzle pieces.
export const PIECE_ODDS = { alien: 50, stranger: 28, neighbor: 14, joe: 6, johndoe: 2 };
// Winnings bonus (percent) for the equipped car, added at the end of every round. Evenly spaced from +1% to +10,000%.
// The Rusty Hatchback and the prestige Midnight Monster Tractor give none.
const MULT = { commuter: 1, zippy: 2, wagon: 4, pickup: 8, coupe: 17, muscle: 35, rally: 70, luxe: 143, sports: 289, super: 588, hyper: 1194, rocket: 2424, gold: 4924, hover: 10000, tractor: 20000 };
CARS.forEach((c) => { c.mult = MULT[c.id] || 0; });
// What one pothole hit costs in repairs with this car. Every car in a tier pays the same price per hit (set Nov 18, 2026):
// Alien $25, Stranger $50, Neighbor $100, Average Joe $200, John Doe $500.
// If a repair costs more than your cash, your cash goes negative (you're in debt).
const TIER_REPAIR = { alien: 25, stranger: 50, neighbor: 100, joe: 200, johndoe: 500 };
CARS.forEach((c) => { c.repair = TIER_REPAIR[c.level] || 25; });
export const PRESTIGE_GAMES = 10; // perfect games (10/10 John Doe) with the monster tractor needed to reset to the next planet
export const carById = (id) => CARS.find((c) => c.id === id) || CARS[0];

// "$1,240", "$6.5M", "$1B"
export function money(n) {
  const v = Math.round(Math.abs(n));
  const sign = n < 0 && v > 0 ? "-" : ""; // cash can go negative after an expensive repair
  if (v >= 999.95e6) return `${sign}$${+(v / 1e9).toFixed(1)}B`;
  if (v >= 1e7) return `${sign}$${+(v / 1e6).toFixed(1)}M`;
  if (v >= 1e6) return `${sign}$${+(v / 1e6).toFixed(2)}M`;
  return sign + "$" + v.toLocaleString("en-US");
}

// ---- drawing ----
function mix(hex, to, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = p(hex), b = p(to);
  return "#" + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
const dark = (c, t = 0.35) => mix(c, "#000000", t);
const light = (c, t = 0.3) => mix(c, "#ffffff", t);

// Per-shape proportions for the "normal" cars: bx = body half-width, bt/bb = body top/bottom, ct = cabin top,
// cw/cwt = cabin half-width at the bottom/top, lamp = tail light style, ex = exhaust pipes.
const SHAPES = {
  hatch: { bx: 72, bt: 60, bb: 98, ct: 26, cw: 52, cwt: 44, lamp: "round", ex: 1 },
  sedan: { bx: 74, bt: 62, bb: 98, ct: 34, cw: 50, cwt: 38, lamp: "twin", ex: 1 },
  wagon: { bx: 74, bt: 58, bb: 98, ct: 20, cw: 62, cwt: 60, lamp: "tall", ex: 1 },
  coupe: { bx: 78, bt: 66, bb: 98, ct: 42, cw: 50, cwt: 36, lamp: "twin", ex: 2 },
  muscle: { bx: 82, bt: 64, bb: 98, ct: 40, cw: 52, cwt: 36, lamp: "round4", ex: 2 },
  rally: { bx: 76, bt: 58, bb: 96, ct: 28, cw: 52, cwt: 44, lamp: "twin", ex: 1 },
  lux: { bx: 80, bt: 62, bb: 98, ct: 34, cw: 54, cwt: 42, lamp: "bar", ex: 2 },
  sports: { bx: 84, bt: 68, bb: 100, ct: 46, cw: 50, cwt: 34, lamp: "twin", ex: 2 },
  super: { bx: 88, bt: 72, bb: 102, ct: 50, cw: 48, cwt: 32, lamp: "led", ex: 2 },
  hyper: { bx: 90, bt: 74, bb: 103, ct: 54, cw: 44, cwt: 28, lamp: "led", ex: 4 },
};

function wheels(s, dim = false) {
  const wh = 22, ww = 24, y = 110 - wh, lx = 100 - s.bx - 2, rx = 100 + s.bx + 2 - ww;
  const tire = (x) => `<rect x="${x}" y="${y}" width="${ww}" height="${wh}" rx="6" fill="#14161c"/><rect x="${x + 4}" y="${y + 4}" width="${ww - 8}" height="5" rx="2" fill="#2b2f3a"/>`;
  return dim ? "" : tire(lx) + tire(rx);
}

function lamps(s, c, broken) {
  const red = "#ff3b3b", dead = "#25272c"; // a dead light is dark grey
  const L = broken >= 1 ? dead : red; // the left light dies at damage 5
  const R = broken >= 2 ? dead : red;
  const y = s.bt + 6, x1 = 100 - s.bx + 6, x2 = 100 + s.bx - 6;
  switch (s.lamp) {
    case "round": return `<circle cx="${x1 + 8}" cy="${y + 8}" r="8" fill="${L}"/><circle cx="${x2 - 8}" cy="${y + 8}" r="8" fill="${R}"/>`;
    case "round4": return [0, 1].map((i) => `<circle cx="${x1 + 7 + i * 17}" cy="${y + 8}" r="7" fill="${L}"/><circle cx="${x2 - 7 - i * 17}" cy="${y + 8}" r="7" fill="${R}"/>`).join("");
    case "tall": return `<rect x="${x1 - 2}" y="${y - 12}" width="12" height="38" rx="3" fill="${L}"/><rect x="${x2 - 10}" y="${y - 12}" width="12" height="38" rx="3" fill="${R}"/>`;
    case "bar": return `<rect x="${x1}" y="${y + 2}" width="${100 - x1 - 3}" height="9" rx="3" fill="${L}"/><rect x="103" y="${y + 2}" width="${x2 - 103}" height="9" rx="3" fill="${R}"/>`;
    case "led": return `<rect x="${x1}" y="${y + 3}" width="34" height="5" rx="2" fill="${L}"/><rect x="${x2 - 34}" y="${y + 3}" width="34" height="5" rx="2" fill="${R}"/><rect x="${x1 + 8}" y="${y + 10}" width="22" height="3" rx="1.5" fill="${L}"/><rect x="${x2 - 30}" y="${y + 10}" width="22" height="3" rx="1.5" fill="${R}"/>`;
    default: return `<rect x="${x1}" y="${y}" width="28" height="12" rx="4" fill="${L}"/><rect x="${x2 - 28}" y="${y}" width="28" height="12" rx="4" fill="${R}"/>`;
  }
}

function exhaust(s) {
  const y = s.bb - 3, pipe = (x) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3.5" fill="#0b0c10"/><ellipse cx="${x}" cy="${y}" rx="3.2" ry="2" fill="#3a3d48"/>`;
  if (s.ex >= 4) return [-34, -20, 20, 34].map((d) => pipe(100 + d)).join("");
  if (s.ex === 2) return pipe(78) + pipe(122);
  return pipe(122);
}

function spoiler(kind, s, c) {
  const k = dark(c, 0.45);
  if (kind === "lip") return `<rect x="${100 - s.bx + 4}" y="${s.bt - 4}" width="${2 * s.bx - 8}" height="6" rx="2" fill="${k}"/>`;
  if (kind === "wing") return `<rect x="${100 - s.bx + 6}" y="${s.ct + 2}" width="${2 * s.bx - 12}" height="7" rx="2" fill="${k}"/><rect x="${100 - 28}" y="${s.ct + 8}" width="5" height="${s.bt - s.ct - 4}" fill="${k}"/><rect x="${100 + 23}" y="${s.ct + 8}" width="5" height="${s.bt - s.ct - 4}" fill="${k}"/>`;
  if (kind === "bigwing") return `<rect x="${100 - s.bx - 4}" y="${s.ct - 4}" width="${2 * s.bx + 8}" height="9" rx="3" fill="${k}"/><rect x="${100 - s.bx - 6}" y="${s.ct - 14}" width="5" height="24" rx="2" fill="${k}"/><rect x="${100 + s.bx + 1}" y="${s.ct - 14}" width="5" height="24" rx="2" fill="${k}"/><rect x="${100 - 30}" y="${s.ct + 5}" width="5" height="${s.bt - s.ct - 2}" fill="${k}"/><rect x="${100 + 25}" y="${s.ct + 5}" width="5" height="${s.bt - s.ct - 2}" fill="${k}"/>`;
  return "";
}

// ---- pothole damage ----
// Every pothole scuffs the car a little more. Levels 0..7 are cumulative (level N keeps everything from the levels below):
//  1 mud splash + road grime + light scratches   2 scraped bumper + cracked windshield   3 dented panel with shadow/highlight
//  4 scraped, bent wheel arch + missing hubcap   5 cracked headlight + dead tail light + smoke   6 loose bumper hanging at an angle,
//  crumpled hood, rust flecks   7 flat tire, crumpled door, bare-metal scrapes everywhere: a beat-up wreck, still the same car.
// Only greys, browns (mud), shadows, white scratch lines, light metal and a little rust orange: no red damage anywhere.
const rng = (seed) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const n1 = (v) => Math.round(v * 10) / 10;
const MUD = ["#6b4a2b", "#51381f", "#8a6a44", "#3f2d1a"];

// a small irregular blob (mud, dirt)
function blob(x, y, r, rnd, fill) {
  const n = 7, p = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, k = r * (0.65 + rnd() * 0.7); p.push([x + Math.cos(a) * k, y + Math.sin(a) * k * 0.8]); }
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${n1(m(p[n - 1], p[0])[0])} ${n1(m(p[n - 1], p[0])[1])}`;
  for (let i = 0; i < n; i++) { const q = m(p[i], p[(i + 1) % n]); d += ` Q${n1(p[i][0])} ${n1(p[i][1])} ${n1(q[0])} ${n1(q[1])}`; }
  return `<path d="${d}Z" fill="${fill}"/>`;
}
// dirt flung up from the road: specks thick near the bottom line yb, thinning upwards, plus a few grime streaks
function mud(x0, x1, yb, h, seed, n = 24, up = true) {
  const rnd = rng(seed); let s = "", st = "";
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * (x1 - x0), y = up ? yb - rnd() * rnd() * h : yb + rnd() * h;
    s += blob(x, y, 0.7 + rnd() * rnd() * 2.6, rnd, MUD[i % 4]);
  }
  for (let i = 0; i < Math.max(2, n / 7 | 0); i++) { const x = x0 + rnd() * (x1 - x0), l = h * (0.5 + rnd() * 0.7); st += `M${n1(x)} ${n1(yb)} q${n1(rnd() * 3 - 1.5)} ${n1(-l * 0.5)} ${n1(rnd() * 4 - 2)} ${n1(-l)}`; }
  return `<g opacity=".82">${s}<path d="${st}" stroke="#5b4025" stroke-opacity=".5" stroke-width="2.2" stroke-linecap="round" fill="none"/></g>`;
}
// thin white scratch lines with a dark edge
function scratches(x, y, w, h, seed, n) {
  const rnd = rng(seed); let a = "", b = "";
  for (let i = 0; i < n; i++) {
    const x1 = x + rnd() * w, y1 = y + rnd() * h, l = 6 + rnd() * 12, an = (rnd() * 50 - 25) * Math.PI / 180;
    const dx = Math.cos(an) * l, dy = Math.sin(an) * l;
    a += `M${n1(x1)} ${n1(y1)} l${n1(dx)} ${n1(dy)}`; b += `M${n1(x1)} ${n1(y1 + 1)} l${n1(dx)} ${n1(dy)}`;
  }
  return `<path d="${b}" stroke="#000" stroke-opacity=".3" stroke-width=".8" fill="none"/><path d="${a}" stroke="#fff" stroke-opacity=".8" stroke-width=".9" stroke-linecap="round" fill="none"/>`;
}
// a patch where the paint is scraped off down to light bare metal
function metal(x, y, w, h, seed) {
  const rnd = rng(seed), p = [];
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; p.push([x + w / 2 + Math.cos(a) * w / 2 * (0.7 + rnd() * 0.4), y + h / 2 + Math.sin(a) * h / 2 * (0.7 + rnd() * 0.4)]); }
  const pl = p.map((q) => `${n1(q[0])},${n1(q[1])}`).join(" "), sh = p.map((q) => `${n1(q[0] + 0.8)},${n1(q[1] + 1)}`).join(" ");
  let lines = "";
  for (let i = 0; i < 3; i++) { const yy = y + h * (0.25 + i * 0.25); lines += `M${n1(x + w * 0.15)} ${n1(yy)} L${n1(x + w * 0.85)} ${n1(yy + rnd() * 2 - 1)}`; }
  return `<polygon points="${sh}" fill="#000" fill-opacity=".35" stroke-linejoin="round"/><polygon points="${pl}" fill="#b9bec7" stroke="#6f747d" stroke-width=".8" stroke-linejoin="round"/><path d="${lines}" stroke="#e8ebf0" stroke-width=".8" fill="none" stroke-opacity=".85"/><path d="M${n1(x + 1)} ${n1(y + h)} h${n1(w * 0.7)}" stroke="#4a4e57" stroke-width=".8" stroke-opacity=".6"/>`;
}
// a dent: shadow in the middle, highlight on one edge and a dark rim on the other
function dent(cx, cy, rx, ry) {
  return `<ellipse cx="${n1(cx + 1)}" cy="${n1(cy + 1)}" rx="${rx}" ry="${ry}" fill="#000" fill-opacity=".24"/>`
    + `<path d="M${n1(cx - rx)} ${n1(cy)} A${rx} ${ry} 0 0 1 ${n1(cx)} ${n1(cy - ry)}" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
    + `<path d="M${n1(cx + rx)} ${n1(cy)} A${rx} ${ry} 0 0 1 ${n1(cx)} ${n1(cy + ry)}" stroke="#000" stroke-opacity=".55" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
    + `<path d="M${n1(cx - rx * 0.6)} ${n1(cy + ry * 0.2)} l${n1(rx * 1.1)} ${n1(-ry * 0.5)}" stroke="#000" stroke-opacity=".3" stroke-width="1" fill="none"/>`;
}
// a spider-web crack in glass or paint, centred on the impact point; k = size
function crack(x, y, k = 1) {
  const rays = [[-14, -9], [2, -13], [15, -5], [13, 9], [-3, 14], [-15, 6]];
  let d = "";
  rays.forEach(([dx, dy], i) => { const m = 0.5 + (i % 3) * 0.12; d += `M${n1(x)} ${n1(y)} l${n1(dx * k * m)} ${n1(dy * k * m)} l${n1(dx * k * (1 - m) * 0.8 + (i % 2 ? 2 : -2))} ${n1(dy * k * (1 - m) * 0.8)}`; });
  d += `M${n1(x - 7 * k)} ${n1(y - 3 * k)} L${n1(x - 2 * k)} ${n1(y - 7 * k)} L${n1(x + 6 * k)} ${n1(y - 4 * k)}`;
  return `<path d="${d}" stroke="#000" stroke-opacity=".45" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(.7 .7)"/><path d="${d}" stroke="#fff" stroke-opacity=".92" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}
// grey smoke puffs drifting up and back from (x, y)
function smokePuffs(x, y, k = 1) {
  return [[0, 0, 7, "#6a6e76", 0.65], [-7, -11, 9, "#7b7f87", 0.55], [-15, -24, 11, "#8d9199", 0.45], [-26, -38, 13, "#a0a4ab", 0.32]].slice(0, 3 + (k > 1 ? 1 : 0))
    .map(([dx, dy, r, c, o]) => `<circle cx="${n1(x + dx * k)}" cy="${n1(y + dy * k)}" r="${n1(r * k)}" fill="${c}" fill-opacity="${o}"/>`).join("");
}
// rust-orange flecks
function rust(x0, x1, y0, y1, seed, n) {
  const rnd = rng(seed); let s = "";
  for (let i = 0; i < n; i++) s += `<circle cx="${n1(x0 + rnd() * (x1 - x0))}" cy="${n1(y0 + rnd() * (y1 - y0))}" r="${n1(0.6 + rnd() * 1.1)}" fill="${i % 2 ? "#a2551f" : "#7a3a14"}"/>`;
  return `<g opacity=".85">${s}</g>`;
}

// The rear view of the car on the road, getting worse with every pothole (damage 1 to 7).
function damageMarks(s, damage) {
  if (damage < 1) return "";
  const cx = 100, wy = s.ct + 6, L = 100 - s.bx, R = 100 + s.bx, W = 2 * s.bx, d = Math.min(7, damage), seed = s.bx * 7 + s.bt;
  let o = mud(L + 3, R - 3, s.bb + 1, 17, seed, 18 + d * 3) + scratches(L + 8, s.bt + 6, W - 16, 24, seed + 1, 3 + d); // 1
  if (d >= 2) o += crack(cx - 8, wy + 8, 1) + metal(L + 9, s.bb - 8, 24, 6, seed + 2) + scratches(R - 40, s.bb - 9, 34, 6, seed + 3, 4); // 2
  if (d >= 3) o += dent(R - 24, s.bt + 22, 15, 9) + scratches(R - 40, s.bt + 14, 30, 16, seed + 4, 4); // 3
  if (d >= 4) { // scraped, bent wheel arches at the low corners
    o += `<path d="M${L + 1} ${s.bb - 20} Q${L + 12} ${s.bb - 26} ${L + 20} ${s.bb - 14}" stroke="#000" stroke-opacity=".55" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
      + metal(L + 2, s.bb - 20, 14, 8, seed + 5) + `<path d="M${R - 1} ${s.bb - 20} Q${R - 10} ${s.bb - 24} ${R - 16} ${s.bb - 12}" stroke="#000" stroke-opacity=".45" stroke-width="2" fill="none" stroke-linecap="round"/>`
      + crack(cx + 12, wy + 14, 0.8);
  }
  if (d >= 5) { // wobbly flat-ish tire on the left, rust flecks
    if (s.cw) o += `<ellipse cx="${L - 1 + 12}" cy="107" rx="16" ry="4.5" fill="#14161c"/><path d="M${L - 4} 104 q12 5 26 0" stroke="#3a3d46" stroke-width="1.4" fill="none"/>`;
    o += rust(L + 4, R - 4, s.bt + 14, s.bb - 4, seed + 6, 9) + mud(L + 3, R - 3, s.bt + 24, 14, seed + 7, 8, false);
  }
  if (d >= 6) { // the bumper has come loose on one side and hangs at an angle
    o += `<rect x="${L + 3}" y="${s.bb - 10}" width="${W * 0.46}" height="10" fill="#0b0c10" opacity=".85"/>`
      + `<g transform="rotate(9 ${cx - 4} ${s.bb - 5})"><rect x="${L + 5}" y="${s.bb - 3}" width="${W * 0.5}" height="9" rx="3" fill="#2f3138" stroke="#5c606b" stroke-width="1"/><path d="M${L + 9} ${s.bb} h${W * 0.38}" stroke="#8a8f99" stroke-opacity=".6" stroke-width="1"/></g>`
      + dent(L + 26, s.bt + 20, 12, 7);
  }
  if (d >= 7) { // a beat-up wreck: crumpled panel, more bare metal, more cracks and grime
    o += `<path d="M${cx - 6} ${s.bt + 6} l10 8 -4 9 12 6 M${cx - 30} ${s.bt + 12} l14 5" stroke="#000" stroke-opacity=".5" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
      + dent(cx - 12, s.bt + 24, 18, 8) + metal(cx + 4, s.bt + 6, 18, 8, seed + 8) + metal(R - 20, s.bb - 20, 14, 9, seed + 9)
      + crack(cx + 18, s.bt + 8, 0.7) + scratches(L + 6, s.bt + 4, W - 12, 34, seed + 10, 8) + rust(L + 4, R - 4, s.bt + 6, s.bb - 6, seed + 11, 12)
      + mud(L + 3, R - 3, s.bb - 3, 24, seed + 12, 22);
  }
  return o;
}

function normalCar(car, damage, f = "") {
  const s = SHAPES[car.shape] || SHAPES.sedan;
  const c = car.color, cx = 100;
  const body = `M${cx - s.bx} ${s.bb} V${s.bt + 8} Q${cx - s.bx} ${s.bt} ${cx - s.bx + 10} ${s.bt} H${cx + s.bx - 10} Q${cx + s.bx} ${s.bt} ${cx + s.bx} ${s.bt + 8} V${s.bb} Z`;
  const cabin = `M${cx - s.cw} ${s.bt + 1} L${cx - s.cwt} ${s.ct + 5} Q${cx - s.cwt + 2} ${s.ct} ${cx - s.cwt + 8} ${s.ct} H${cx + s.cwt - 8} Q${cx + s.cwt - 2} ${s.ct} ${cx + s.cwt} ${s.ct + 5} L${cx + s.cw} ${s.bt + 1} Z`;
  const win = `M${cx - s.cw + 9} ${s.bt - 3} L${cx - s.cwt + 6} ${s.ct + 9} H${cx + s.cwt - 6} L${cx + s.cw - 9} ${s.bt - 3} Z`;
  const fill = car.gold ? "url(#gold)" : c;
  const defs = car.gold ? `<defs><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2a8"/><stop offset=".45" stop-color="#ffcf40"/><stop offset="1" stop-color="#b8860b"/></linearGradient></defs>` : "";
  const stripes = car.stripes ? `<rect x="${cx - 16}" y="${s.ct + 2}" width="9" height="${s.bb - s.ct - 12}" fill="${car.stripes}" opacity=".95"/><rect x="${cx + 7}" y="${s.ct + 2}" width="9" height="${s.bb - s.ct - 12}" fill="${car.stripes}" opacity=".95"/>` : "";
  const accent = car.accent ? `<rect x="${cx - s.bx}" y="${s.bb - 22}" width="${2 * s.bx}" height="6" fill="${car.accent}"/><rect x="${cx - 18}" y="${s.bt + 12}" width="36" height="16" rx="3" fill="${car.accent}"/>` : "";
  const rust = car.rust ? `<g fill="#6b3f1a" opacity=".7"><circle cx="${cx - 44}" cy="${s.bt + 22}" r="6"/><circle cx="${cx + 38}" cy="${s.bt + 28}" r="4.5"/><circle cx="${cx + 52}" cy="${s.bb - 8}" r="5"/><circle cx="${cx - 30}" cy="${s.bb - 12}" r="3.5"/></g>` : "";
  const neon = car.neon ? `<rect x="${cx - s.bx + 2}" y="${s.bb - 2}" width="${2 * s.bx - 4}" height="3" rx="1.5" fill="${car.neon}"/><ellipse cx="${cx}" cy="110" rx="${s.bx}" ry="5" fill="${car.neon}" opacity=".35"/>` : "";
  const sparkle = car.gold ? `<path d="M${cx + 50} ${s.ct + 8} l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="#fff" opacity=".9"/>` : "";
  return `${defs}<ellipse cx="${cx}" cy="110" rx="${s.bx + 8}" ry="6" fill="#000" opacity=".35"/>
    ${wheels(s)}
    <path d="${cabin}" fill="${dark(c, car.gold ? 0.15 : 0.12)}"/>
    <path d="${win}" fill="#9fc9ff" opacity=".85"/>${f}
    ${spoiler(car.spoiler, s, c)}
    <path d="${body}" fill="${fill}"/>
    <path d="M${cx - s.bx + 3} ${s.bt + 4} H${cx + s.bx - 3}" stroke="${light(c, 0.5)}" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>
    ${stripes}${accent}${rust}
    <rect x="${cx - s.bx + 4}" y="${s.bb - 10}" width="${2 * s.bx - 8}" height="10" rx="3" fill="${dark(c, 0.55)}"/>
    ${lamps(s, c, damage >= 5 ? 1 : -1)}
    <rect x="${cx - 14}" y="${s.bt + 16}" width="28" height="12" rx="2" fill="#f4f4ee"/><rect x="${cx - 10}" y="${s.bt + 19}" width="20" height="2" fill="#9aa"/>
    ${exhaust(s)}${neon}${sparkle}${damageMarks(s, damage)}`;
}

function pickup(car, damage, f = "") {
  const c = car.color, s = { bx: 76, bt: 56, bb: 98, ct: 24, lamp: "tall", ex: 1 };
  return `<ellipse cx="100" cy="110" rx="84" ry="6" fill="#000" opacity=".35"/>${wheels(s)}
    <path d="M56 56 L64 28 Q66 24 72 24 H128 Q134 24 136 28 L144 56 Z" fill="${dark(c, 0.15)}"/><path d="M64 52 L70 30 H130 L136 52 Z" fill="#9fc9ff" opacity=".85"/>${f}
    <path d="M24 98 V64 Q24 56 32 56 H168 Q176 56 176 64 V98 Z" fill="${c}"/>
    <rect x="30" y="60" width="140" height="5" rx="2" fill="${dark(c, 0.3)}"/><rect x="90" y="72" width="20" height="6" rx="3" fill="${dark(c, 0.5)}"/>
    <rect x="26" y="64" width="12" height="30" rx="3" fill="#ff3b3b"/><rect x="162" y="64" width="12" height="30" rx="3" fill="#ff3b3b"/>
    <rect x="28" y="88" width="144" height="10" rx="3" fill="#2b2d33"/><rect x="84" y="80" width="32" height="8" rx="1" fill="#f4f4ee"/>
    ${exhaust(s)}${damageMarks({ bx: 76, bt: 56, bb: 98, ct: 28 }, damage)}`;
}

function rocket(car, damage, f = "") {
  const c = car.color, a = car.accent;
  const flame = (x) => `<path d="M${x - 9} 100 Q${x} 128 ${x + 9} 100 Z" fill="#ff9d2e" opacity=".9"/><path d="M${x - 5} 100 Q${x} 118 ${x + 5} 100 Z" fill="#fff3a8"/>`;
  return `<ellipse cx="100" cy="112" rx="80" ry="6" fill="#000" opacity=".3"/>
    <path d="M26 70 L6 100 H34 Z M174 70 L194 100 H166 Z" fill="${a}"/>
    <path d="M62 98 V50 Q62 22 100 12 Q138 22 138 50 V98 Z" fill="${c}"/>
    <path d="M78 52 Q100 26 122 52 Z" fill="#9fc9ff" opacity=".9"/>${f}
    <rect x="62" y="62" width="76" height="8" fill="${a}"/><rect x="62" y="78" width="76" height="4" fill="${a}" opacity=".7"/>
    <path d="M58 100 H80 L74 112 H64 Z M120 100 H142 L136 112 H126 Z M89 100 H111 L106 114 H94 Z" fill="#2b2d33"/>
    ${flame(69)}${flame(131)}${flame(100)}
    ${damageMarks({ bx: 38, bt: 52, bb: 98, ct: 36 }, damage)}`;
}

function hover(car, damage, f = "") {
  const n = car.neon, c = car.color;
  return `<ellipse cx="100" cy="108" rx="84" ry="9" fill="${n}" opacity=".4"/><ellipse cx="100" cy="108" rx="60" ry="5" fill="${n}" opacity=".6"/>
    <path d="M18 92 V74 Q18 62 32 60 L52 56 L66 34 Q70 28 78 28 H122 Q130 28 134 34 L148 56 L168 60 Q182 62 182 74 V92 Q182 98 174 98 H26 Q18 98 18 92 Z" fill="${c}"/>
    <path d="M70 54 L80 36 H120 L130 54 Z" fill="#7be7ff" opacity=".85"/>${f}
    <circle cx="44" cy="86" r="13" fill="#10222a"/><circle cx="44" cy="86" r="8" fill="${n}"/><circle cx="156" cy="86" r="13" fill="#10222a"/><circle cx="156" cy="86" r="8" fill="${n}"/>
    <rect x="62" y="68" width="76" height="6" rx="3" fill="${n}"/><rect x="26" y="96" width="148" height="4" rx="2" fill="${n}" opacity=".9"/>
    ${damageMarks({ bx: 82, bt: 60, bb: 98, ct: 38 }, damage)}`;
}

function tractor(car, damage, f = "") {
  const c = car.color, y = car.accent;
  return `<rect x="86" y="14" width="9" height="30" rx="3" fill="#2b2f3a"/><rect x="84" y="10" width="13" height="6" rx="2" fill="#14161c"/>
    <rect x="60" y="24" width="80" height="8" rx="3" fill="${dark(c, 0.3)}"/><rect x="64" y="30" width="72" height="44" rx="6" fill="${c}"/>
    <rect x="72" y="36" width="56" height="30" rx="4" fill="#9fe3ff" opacity=".85"/>${f}<rect x="98" y="36" width="4" height="30" fill="${dark(c, 0.3)}"/>
    <rect x="50" y="66" width="100" height="30" rx="6" fill="${c}"/><rect x="50" y="86" width="100" height="6" fill="${y}"/>
    <rect x="22" y="40" width="40" height="70" rx="12" fill="#14161c"/><rect x="138" y="40" width="40" height="70" rx="12" fill="#14161c"/>
    ${[48, 60, 72, 84, 96].map((yy) => `<rect x="24" y="${yy}" width="36" height="4" rx="2" fill="#2b2f3a"/><rect x="140" y="${yy}" width="36" height="4" rx="2" fill="#2b2f3a"/>`).join("")}
    <circle cx="42" cy="75" r="11" fill="${y}"/><circle cx="42" cy="75" r="4" fill="${dark(y, 0.4)}"/><circle cx="158" cy="75" r="11" fill="${y}"/><circle cx="158" cy="75" r="4" fill="${dark(y, 0.4)}"/>
    <rect x="68" y="76" width="9" height="8" rx="2" fill="${damage >= 5 ? "#25272c" : "#ff3b3b"}"/><rect x="123" y="76" width="9" height="8" rx="2" fill="#ff3b3b"/>
    <rect x="92" y="96" width="16" height="10" rx="2" fill="#2b2f3a"/><circle cx="100" cy="101" r="3" fill="#8f98a6"/>
    ${damageMarks({ bx: 50, bt: 66, bb: 96, ct: 36 }, damage)}`;
}

// Lifted monster tractor from behind: giant gold-rimmed tires, roll bar, twin stacks.
function monster(car, damage, f = "") {
  const c = car.color, y = car.accent;
  const tire = (x) => `<rect x="${x}" y="30" width="46" height="92" rx="16" fill="#0d0f13"/>
    ${[40, 52, 64, 76, 88, 100, 112].map((yy) => `<rect x="${x + 3}" y="${yy}" width="40" height="5" rx="2" fill="#2b2f3a"/>`).join("")}
    <circle cx="${x + 23}" cy="76" r="13" fill="${y}"/><circle cx="${x + 23}" cy="76" r="5" fill="${dark(y, 0.45)}"/>`;
  return `<rect x="70" y="4" width="8" height="30" rx="3" fill="${y}"/><rect x="122" y="4" width="8" height="30" rx="3" fill="${y}"/>
    <rect x="68" y="2" width="12" height="5" rx="2" fill="#14161c"/><rect x="120" y="2" width="12" height="5" rx="2" fill="#14161c"/>
    <path d="M66 24 V16 Q66 10 72 10 H128 Q134 10 134 16 V24" stroke="${dark(y, 0.2)}" stroke-width="5" fill="none"/>
    <rect x="64" y="22" width="72" height="40" rx="6" fill="${c}"/><rect x="72" y="28" width="56" height="26" rx="4" fill="#9fe3ff" opacity=".8"/>${f}
    <rect x="98" y="28" width="4" height="26" fill="${dark(c, 0.3)}"/>
    <rect x="46" y="56" width="108" height="30" rx="6" fill="${c}"/><rect x="46" y="76" width="108" height="5" fill="${y}"/>
    <rect x="86" y="86" width="28" height="22" fill="#2b2f3a"/><rect x="70" y="100" width="60" height="6" rx="3" fill="#3a3f4b"/>
    ${tire(4)}${tire(150)}
    <rect x="58" y="62" width="10" height="9" rx="2" fill="${damage >= 5 ? "#25272c" : "#ff3b3b"}"/><rect x="132" y="62" width="10" height="9" rx="2" fill="#ff3b3b"/>
    ${damageMarks({ bx: 46, bt: 56, bb: 86, ct: 28 }, damage)}`;
}


// ---------- the farmer: straw hat, straw in his mouth, a different pose for each rarity tier ----------
const TIER_POSE = { alien: 0, stranger: 1, neighbor: 2, joe: 3, johndoe: 4 };
const poseOf = (car) => TIER_POSE[car.level] ?? 0;
const SKIN = "#f1c27d", HATC = "#e8c66b", HATD = "#b8932f", STRAW = "#f0d25a";

// seen from behind in the rear window: hat, ear, a bit of cheek, and the straw poking out to the left
function farmerRear(hx, hy, pose) {
  const hat = pose === 4 ? "#ffd84a" : HATC;
  const arm = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#c0392b" stroke-width="5" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="3" fill="${SKIN}"/>`;
  let extra = "";
  if (pose === 1) extra = arm(hx - 8, hy + 8, hx - 22, hy + 6); // elbow out the window
  if (pose === 2) extra = arm(hx + 8, hy + 8, hx + 20, hy - 6) + `<path d="M${hx + 17} ${hy - 9} l2 -4 M${hx + 20} ${hy - 9} l3 -3" stroke="${SKIN}" stroke-width="1.6" stroke-linecap="round"/>`; // waving
  if (pose === 3) extra = arm(hx + 8, hy + 8, hx + 22, hy - 2) + `<rect x="${hx + 20}" y="${hy - 9}" width="3.4" height="8" rx="1.5" fill="${SKIN}"/>`; // thumbs up
  if (pose === 4) extra = arm(hx - 8, hy + 8, hx - 20, hy - 8) + arm(hx + 8, hy + 8, hx + 20, hy - 8) + `<path d="M${hx} ${hy - 22} l1.6 4 4 .4 -3 2.8 .9 4 -3.5 -2.1 -3.5 2.1 .9 -4 -3 -2.8 4 -.4z" fill="#fff2a8" stroke="#b8860b" stroke-width=".6"/>`; // cheering
  const shades = pose >= 3 ? `<path d="M${hx - 7} ${hy + 1} h14" stroke="#14161c" stroke-width="2.4"/>` : "";
  return `<g class="farmer-rear">${extra}
    <rect x="${hx - 9}" y="${hy + 3}" width="18" height="14" rx="4" fill="#c0392b"/><path d="M${hx - 3} ${hy + 3} v14 M${hx + 3} ${hy + 3} v14" stroke="#7aa6d8" stroke-width="3"/>
    <circle cx="${hx}" cy="${hy}" r="6.6" fill="${SKIN}"/><ellipse cx="${hx - 6.6}" cy="${hy + 1}" rx="1.6" ry="2.4" fill="#e0a95f"/><ellipse cx="${hx + 6.6}" cy="${hy + 1}" rx="1.6" ry="2.4" fill="#e0a95f"/>${shades}
    <path d="M${hx - 6} ${hy - 1} Q${hx} ${hy - 5} ${hx + 6} ${hy - 1} V${hy + 1} Q${hx} ${hy - 2} ${hx - 6} ${hy + 1}Z" fill="#6b4423"/>
    <path d="M${hx - 7} ${hy - 4} Q${hx - 7} ${hy - 13} ${hx} ${hy - 13} Q${hx + 7} ${hy - 13} ${hx + 7} ${hy - 4} Z" fill="${hat}" stroke="${HATD}" stroke-width=".8"/>
    <rect x="${hx - 7}" y="${hy - 7}" width="14" height="3" fill="${pose === 4 ? "#b8860b" : "#c0392b"}"/>
    <ellipse cx="${hx}" cy="${hy - 3.6}" rx="13" ry="3.4" fill="${hat}" stroke="${HATD}" stroke-width=".8"/>
    <path d="M${hx - 5} ${hy + 4} L${hx - 27} ${hy - 3}" stroke="${STRAW}" stroke-width="1.8" stroke-linecap="round"/><path d="M${hx - 27} ${hy - 3} l-3 -1.4" stroke="#caa92e" stroke-width="1.2" stroke-linecap="round"/></g>`;
}

// standing in front of the car, leaning back on it, arms and boots by tier
function farmerSide(cx, pose) {
  const hat = pose === 4 ? "#ffd84a" : HATC, band = pose === 4 ? "#b8860b" : "#c0392b";
  const hy = 30;
  const armL = { 0: `<path d="M${cx - 9} 46 Q${cx} 56 ${cx + 8} 50" stroke="#c0392b" stroke-width="6" fill="none" stroke-linecap="round"/>`, 1: `<path d="M${cx - 9} 46 L${cx - 14} 58 L${cx - 7} 62" stroke="#c0392b" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, 2: `<path d="M${cx - 9} 46 L${cx - 16} 56 L${cx - 10} 62" stroke="#c0392b" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, 3: `<path d="M${cx - 9} 46 L${cx - 15} 58 L${cx - 9} 56" stroke="#c0392b" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="${cx - 14}" y="52" width="9" height="8" rx="1.5" fill="#fff" stroke="#8a8f99" stroke-width="1"/><path d="M${cx - 5} 54 q4 1 0 4" stroke="#8a8f99" fill="none"/>`, 4: `<path d="M${cx - 9} 46 L${cx - 18} 38 L${cx - 14} 28" stroke="#c0392b" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` }[pose];
  const armR = { 0: `<path d="M${cx + 9} 46 Q${cx} 58 ${cx - 8} 52" stroke="#c0392b" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="${cx - 8}" cy="52" r="3" fill="${SKIN}"/>`, 1: `<path d="M${cx + 9} 46 L${cx + 15} 58 L${cx + 8} 62" stroke="#c0392b" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, 2: `<path d="M${cx + 9} 46 L${cx + 20} 36 L${cx + 22} 24" stroke="#c0392b" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${cx + 22}" cy="22" r="3.4" fill="${SKIN}"/><path d="M${cx + 19} 20 l-1 -4 M${cx + 22} 19 l0 -4 M${cx + 25} 20 l1 -4" stroke="${SKIN}" stroke-width="1.5" stroke-linecap="round"/>`, 3: `<path d="M${cx + 9} 46 L${cx + 14} 58 L${cx + 22} 56" stroke="#c0392b" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="${cx + 20}" y="50" width="4" height="9" rx="2" fill="${SKIN}"/><rect x="${cx + 20}" y="46" width="3.2" height="6" rx="1.6" fill="${SKIN}"/>`, 4: `<path d="M${cx + 9} 46 L${cx + 20} 36 L${cx + 24} 22" stroke="#c0392b" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="${cx + 22}" y="12" width="4" height="9" rx="2" fill="${SKIN}"/><rect x="${cx + 22}" y="9" width="3.2" height="6" rx="1.6" fill="${SKIN}"/><path d="M${cx + 30} 10 l1.6 4 4 .4 -3 2.8 .9 4 -3.5 -2.1 -3.5 2.1 .9 -4 -3 -2.8 4 -.4z" fill="#fff2a8" stroke="#b8860b" stroke-width=".6"/>` }[pose];
  const handsL = pose === 0 ? "" : pose === 4 ? `<circle cx="${cx - 14}" cy="27" r="3.2" fill="${SKIN}"/>` : `<circle cx="${cx - (pose === 3 ? 7 : pose === 2 ? 10 : 7)}" cy="${pose === 3 ? 56 : 62}" r="3" fill="${SKIN}"/>`;
  const boots = pose % 2 === 0 ? `<rect x="${cx - 12}" y="86" width="12" height="6" rx="2.5" fill="#5a3a1c"/><rect x="${cx - 1}" y="86" width="13" height="6" rx="2.5" fill="#5a3a1c"/>` : `<rect x="${cx - 9}" y="86" width="12" height="6" rx="2.5" fill="#5a3a1c"/><rect x="${cx - 3}" y="86" width="13" height="6" rx="2.5" fill="#4a2f16"/>`;
  const legs = pose % 2 === 0 ? `<path d="M${cx - 5} 64 L${cx - 8} 88 M${cx + 5} 64 L${cx + 8} 88" stroke="#3f6fb0" stroke-width="8" stroke-linecap="round"/>` : `<path d="M${cx - 5} 64 L${cx + 3} 88 M${cx + 5} 64 L${cx - 1} 88" stroke="#3f6fb0" stroke-width="8" stroke-linecap="round"/>`;
  const shades = pose >= 3 ? `<rect x="${cx - 7}" y="${hy - 2}" width="14" height="4.4" rx="2" fill="#14161c"/>` : `<circle cx="${cx - 3}" cy="${hy - 0.6}" r="1.2" fill="#2a1a10"/><circle cx="${cx + 3}" cy="${hy - 0.6}" r="1.2" fill="#2a1a10"/>`;
  return `<g class="farmer-side" transform="rotate(-4 ${cx} 92)">
    <ellipse cx="${cx}" cy="92" rx="17" ry="2.6" fill="#000" opacity=".25"/>${legs}${boots}
    <rect x="${cx - 11}" y="40" width="22" height="26" rx="5" fill="#c0392b"/><path d="M${cx - 5} 40 V66 M${cx + 5} 40 V66 M${cx - 11} 52 H${cx + 11}" stroke="#a02a1e" stroke-width="1"/>
    <rect x="${cx - 8}" y="50" width="16" height="16" rx="2" fill="#3f6fb0"/><path d="M${cx - 6} 50 L${cx - 8} 41 M${cx + 6} 50 L${cx + 8} 41" stroke="#3f6fb0" stroke-width="2.4"/><circle cx="${cx - 6}" cy="52" r="1.2" fill="#ffd84a"/><circle cx="${cx + 6}" cy="52" r="1.2" fill="#ffd84a"/>
    ${armL}${handsL}${armR}
    <circle cx="${cx}" cy="${hy}" r="9" fill="${SKIN}"/>${shades}
    <path d="M${cx - 3} ${hy + 4.4} Q${cx} ${hy + 6.6} ${cx + 3} ${hy + 4.4}" stroke="#8a4b2a" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <path d="M${cx + 2} ${hy + 5} L${cx + 17} ${hy - 1}" stroke="${STRAW}" stroke-width="1.8" stroke-linecap="round"/><path d="M${cx + 17} ${hy - 1} l3 -1.4" stroke="#caa92e" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M${cx - 8} ${hy - 4} Q${cx - 8} ${hy - 17} ${cx} ${hy - 17} Q${cx + 8} ${hy - 17} ${cx + 8} ${hy - 4} Z" fill="${hat}" stroke="${HATD}" stroke-width=".9"/>
    <rect x="${cx - 8}" y="${hy - 9}" width="16" height="3.4" fill="${band}"/>
    <ellipse cx="${cx}" cy="${hy - 5}" rx="16" ry="3.8" fill="${hat}" stroke="${HATD}" stroke-width=".9"/></g>`;
}

// where the head sits in each rear window
function farmerRearFor(c) {
  const p = poseOf(c);
  const s = SHAPES[c.shape];
  if (s) return farmerRear(86, s.bt - 6, p);
  if (c.shape === "pickup") return farmerRear(88, 46, p);
  if (c.shape === "rocket") return farmerRear(100, 46, p);
  if (c.shape === "hover") return farmerRear(90, 52, p);
  if (c.shape === "tractor") return farmerRear(86, 60, p);
  return farmerRear(86, 52, p); // monster
}

// The car as an SVG string. damage 0..7: pothole scuffs, dirt, cracks, dents, a hanging bumper and a dead tail light.
export function carSVG(car, { damage = 0, farmer = false } = {}) {
  const c = typeof car === "string" ? carById(car) : car;
  const d = Math.max(0, Math.min(7, damage | 0)); // the car on the road shows all 7 levels of pothole damage
  const f = farmer ? farmerRearFor(c) : "";
  const inner = c.shape === "pickup" ? pickup(c, d, f) : c.shape === "rocket" ? rocket(c, d, f) : c.shape === "hover" ? hover(c, d, f) : c.shape === "tractor" ? tractor(c, d, f) : c.shape === "monster" ? monster(c, d, f) : normalCar(c, d, f);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 128" width="200" height="128">${inner}</svg>`;
}
export const carDataURI = (car, opts) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(carSVG(car, opts));

// ---------- side view (used by the end-of-game repair scene) ----------
// The car faces right. Pothole damage comes in seven layers (<g class="dmg d1"> .. d7, level N has d1..dN) so the repair
// scene can take them off one by one, d7 first. d5 includes the grey smoke.
const SIDE = {
  hatch: { cab: [[56, 50], [66, 26], [138, 26], [172, 50]], lo: 50, hi: 74 },
  sedan: { cab: [[60, 50], [84, 26], [148, 26], [176, 50]], lo: 50, hi: 74 },
  wagon: { cab: [[44, 50], [52, 24], [160, 24], [178, 50]], lo: 50, hi: 74 },
  coupe: { cab: [[72, 50], [104, 28], [150, 28], [186, 50]], lo: 52, hi: 74 },
  muscle: { cab: [[76, 50], [102, 28], [144, 28], [186, 50]], lo: 50, hi: 74 },
  rally: { cab: [[56, 50], [70, 26], [140, 26], [172, 50]], lo: 48, hi: 74 },
  lux: { cab: [[58, 50], [86, 26], [152, 26], [180, 50]], lo: 50, hi: 74 },
  sports: { cab: [[84, 54], [114, 34], [150, 34], [192, 54]], lo: 54, hi: 74 },
  super: { cab: [[90, 56], [118, 38], [152, 38], [196, 56]], lo: 56, hi: 74 },
  hyper: { cab: [[94, 58], [120, 42], [152, 42], [198, 58]], lo: 58, hi: 74 },
  pickup: { cab: [[100, 50], [114, 24], [158, 24], [184, 50]], lo: 50, hi: 74 },
};
const pts = (a) => a.map((p) => p.join(",")).join(" ");

// Pothole damage on the side view. g describes where things are on this car: front/rear x of the body, top/bot y of the body,
// body extent bx0..bx1, wheels [rear, front] as {x,y,r}, ws = windshield centre, door = a flat panel, hood = a spot on the hood,
// hl = headlight, tl = tail light. Returns one self-contained group per level (class "dmg dN", N = 1..d) so the repair scene
// can remove them one by one from the worst down to level 1. Level 5 also holds the (grey) smoke.
function sideDamage(g, d) {
  const { front, top, bot, bx0, bx1, wheels: [rw, fw], ws, door, hood, hl, tl } = g, seed = Math.round(front * 3 + top * 7 + bx0);
  const wheelMud = (w, sd) => mud(w.x - w.r * 1.3, w.x + w.r * 0.2, w.y - w.r * 0.2, w.r * 1.3, sd, 8);
  const G = [];
  G[1] = mud(bx0 + 4, bx1 - 4, bot, 14, seed, 34) + wheelMud(rw, seed + 1) + wheelMud(fw, seed + 2) + scratches(door.x - 30, door.y - 6, 60, 14, seed + 3, 4) + scratches(hood.x - 12, hood.y - 4, 28, 8, seed + 4, 2);
  G[2] = crack(ws.x, ws.y, 1) + metal(front - 16, bot - 12, 15, 8, seed + 5) + scratches(front - 30, bot - 10, 28, 8, seed + 6, 5);
  G[3] = dent(door.x, door.y, 17, 9) + scratches(door.x - 24, door.y - 10, 40, 20, seed + 7, 4) + metal(door.x + 8, door.y + 3, 12, 6, seed + 8);
  G[4] = `<path d="M${fw.x - fw.r - 4} ${fw.y} A${fw.r + 4} ${fw.r + 4} 0 0 1 ${fw.x - 3} ${fw.y - fw.r - 6} L${fw.x + 1} ${fw.y - fw.r - 2} A${fw.r + 4} ${fw.r + 4} 0 0 1 ${fw.x + fw.r + 4} ${fw.y}" stroke="#2a2c31" stroke-width="3.2" fill="none" stroke-linejoin="round"/>`
    + metal(fw.x - fw.r - 2, fw.y - fw.r - 5, 12, 6, seed + 9) + scratches(fw.x - fw.r, fw.y - fw.r - 8, fw.r * 1.8, 8, seed + 10, 3)
    + `<circle cx="${rw.x}" cy="${rw.y}" r="${n1(rw.r * 0.62)}" fill="#14161c"/><circle cx="${rw.x}" cy="${rw.y}" r="${n1(rw.r * 0.3)}" fill="#3a3d46"/>` // hubcap gone: bare dark hub with lug nuts
    + [0, 1, 2, 3, 4].map((i) => `<circle cx="${n1(rw.x + Math.cos(i * 1.2566) * rw.r * 0.45)}" cy="${n1(rw.y + Math.sin(i * 1.2566) * rw.r * 0.45)}" r="${n1(rw.r * 0.07)}" fill="#8a8f99"/>`).join("");
  G[5] = `<ellipse cx="${hl[0]}" cy="${hl[1]}" rx="6" ry="4.5" fill="#2b2d33"/>` + crack(hl[0] - 1, hl[1], 0.45) + `<ellipse cx="${tl[0]}" cy="${tl[1]}" rx="5" ry="4.5" fill="#1d1f24"/>` // cracked headlight, dead tail light
    + smokePuffs(hood.x - 4, hood.y - 4, 1) + rust(hood.x - 24, hood.x + 10, hood.y - 2, hood.y + 8, seed + 11, 5);
  G[6] = `<g transform="rotate(16 ${front - 22} ${bot - 8})"><rect x="${front - 22}" y="${bot - 8}" width="30" height="8" rx="3" fill="#2f3138" stroke="#6a6e78" stroke-width="1"/><path d="M${front - 18} ${bot - 4} h22" stroke="#8a8f99" stroke-opacity=".6"/></g>` // loose bumper hanging at an angle
    + `<path d="M${hood.x - 20} ${hood.y + 1} l9 5 -3 5 11 3 M${hood.x - 4} ${hood.y - 3} l8 4" stroke="#000" stroke-opacity=".55" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + dent(hood.x - 6, hood.y + 4, 14, 5) // crumpled hood
    + rust(bx0 + 10, bx1 - 10, top + 6, bot - 4, seed + 12, 10);
  G[7] = `<ellipse cx="${fw.x}" cy="${n1(fw.y + fw.r * 0.78)}" rx="${n1(fw.r * 1.3)}" ry="${n1(fw.r * 0.4)}" fill="#14161c"/><ellipse cx="${fw.x}" cy="${n1(fw.y + fw.r * 0.1)}" rx="${n1(fw.r * 0.62)}" ry="${n1(fw.r * 0.5)}" fill="#7d838e" transform="rotate(-8 ${fw.x} ${fw.y})"/><circle cx="${fw.x}" cy="${n1(fw.y + fw.r * 0.1)}" r="${n1(fw.r * 0.15)}" fill="#14161c"/>` // flat, sagging front tire
    + `<path d="M${door.x - 16} ${door.y - 8} l12 7 -5 7 15 4 M${door.x + 10} ${door.y - 9} l-7 9 10 5" stroke="#000" stroke-opacity=".55" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + dent(door.x - 8, door.y + 2, 20, 10) // crumpled door
    + metal(door.x - 26, door.y - 12, 16, 8, seed + 13) + metal(hood.x - 24, hood.y - 6, 16, 8, seed + 14) + metal(bx0 + 4, bot - 16, 14, 9, seed + 15)
    + `<g transform="rotate(-10 ${bx0 + 14} ${bot - 4})"><rect x="${bx0 - 2}" y="${bot - 6}" width="26" height="7" rx="3" fill="#2f3138" stroke="#6a6e78" stroke-width="1"/></g>` // rear bumper sagging too
    + smokePuffs(hood.x - 18, hood.y - 2, 1.3) + scratches(bx0 + 10, top + 2, bx1 - bx0 - 20, bot - top - 6, seed + 16, 9) + rust(bx0 + 6, bx1 - 6, top + 4, bot - 2, seed + 17, 14)
    + mud(bx0 + 4, bx1 - 4, bot - 2, 22, seed + 18, 26);
  let out = "";
  for (let i = 1; i <= d; i++) out += `<g class="dmg d${i}">${G[i]}</g>`;
  return out;
}

export function carSideSVG(car, { damage = 0, farmer = false } = {}) {
  const c = typeof car === "string" ? carById(car) : car;
  const d = Math.max(0, Math.min(7, damage | 0));
  const wheel = (x, r = 13) => `<g><circle cx="${x}" cy="76" r="${r}" fill="#14161c"/><circle cx="${x}" cy="76" r="${r * 0.55}" fill="#9aa3b2"/><circle cx="${x}" cy="76" r="${r * 0.18}" fill="#14161c"/></g>`;
  let inner, g;
  if (c.shape === "rocket") {
    inner = `<path d="M18 64 Q18 46 44 44 H170 Q218 44 226 62 Q218 80 170 80 H44 Q18 80 18 64 Z" fill="${c.color}"/><path d="M18 64 L2 84 L40 78 Z M18 62 L2 42 L40 48 Z" fill="${c.accent}"/>
      <ellipse cx="170" cy="58" rx="22" ry="8" fill="#7be7ff" opacity=".85"/><rect x="60" y="56" width="90" height="6" fill="${c.accent}"/>${wheel(70, 11)}${wheel(176, 11)}`;
    g = { front: 222, top: 46, bot: 79, bx0: 22, bx1: 218, wheels: [{ x: 70, y: 76, r: 11 }, { x: 176, y: 76, r: 11 }], ws: { x: 170, y: 58 }, door: { x: 110, y: 66 }, hood: { x: 206, y: 52 }, hl: [217, 62], tl: [30, 64] };
  } else if (c.shape === "hover") {
    inner = `<ellipse cx="120" cy="86" rx="92" ry="8" fill="${c.neon}" opacity=".45"/><path d="M14 70 Q14 54 40 52 L84 48 L104 28 H152 L184 48 Q226 52 226 66 Q226 76 214 76 H26 Q14 76 14 70 Z" fill="${c.color}"/>
      <path d="M92 48 L108 32 H148 L172 48 Z" fill="#7be7ff" opacity=".85"/><rect x="26" y="72" width="188" height="4" rx="2" fill="${c.neon}"/><circle cx="60" cy="68" r="7" fill="${c.neon}"/><circle cx="188" cy="68" r="7" fill="${c.neon}"/>`;
    g = { front: 222, top: 50, bot: 74, bx0: 18, bx1: 222, wheels: [{ x: 60, y: 68, r: 7 }, { x: 188, y: 68, r: 7 }], ws: { x: 150, y: 41 }, door: { x: 120, y: 60 }, hood: { x: 200, y: 54 }, hl: [219, 62], tl: [22, 64] };
  } else if (c.shape === "tractor") {
    inner = `<rect x="60" y="14" width="8" height="30" rx="3" fill="#2b2f3a"/><rect x="58" y="10" width="12" height="6" rx="2" fill="#14161c"/>
      <rect x="96" y="22" width="62" height="34" rx="4" fill="${c.color}"/><rect x="102" y="28" width="22" height="22" rx="2" fill="#9fe3ff" opacity=".85"/><rect x="128" y="28" width="24" height="22" rx="2" fill="#9fe3ff" opacity=".85"/>
      <rect x="92" y="18" width="70" height="6" rx="2" fill="${dark(c.color, 0.3)}"/>
      <path d="M150 44 H214 Q222 44 222 52 V66 H150 Z" fill="${c.color}"/><rect x="150" y="62" width="74" height="6" fill="${c.accent}"/>
      <circle cx="82" cy="62" r="30" fill="#14161c"/><circle cx="82" cy="62" r="18" fill="${c.accent}"/><circle cx="82" cy="62" r="6" fill="${dark(c.accent, 0.4)}"/>
      <circle cx="196" cy="74" r="16" fill="#14161c"/><circle cx="196" cy="74" r="8" fill="${c.accent}"/>`;
    g = { front: 220, top: 46, bot: 66, bx0: 100, bx1: 220, wheels: [{ x: 82, y: 62, r: 30 }, { x: 196, y: 74, r: 16 }], ws: { x: 140, y: 38 }, door: { x: 126, y: 46 }, hood: { x: 200, y: 50 }, hl: [219, 54], tl: [100, 30] };
  } else if (c.shape === "monster") {
    const big = (x) => `<circle cx="${x}" cy="68" r="27" fill="#0d0f13"/><circle cx="${x}" cy="68" r="21" fill="none" stroke="#2b2f3a" stroke-width="4" stroke-dasharray="5 4"/><circle cx="${x}" cy="68" r="12" fill="${c.accent}"/><circle cx="${x}" cy="68" r="4" fill="${dark(c.accent, 0.45)}"/>`;
    inner = `<rect x="70" y="2" width="7" height="22" rx="3" fill="${c.accent}"/>
      <path d="M96 14 V8 Q96 4 100 4 H150 Q154 4 154 8 V14" stroke="${dark(c.accent, 0.2)}" stroke-width="4" fill="none"/>
      <rect x="94" y="12" width="64" height="26" rx="4" fill="${c.color}"/><rect x="100" y="17" width="22" height="16" rx="2" fill="#9fe3ff" opacity=".85"/><rect x="126" y="17" width="26" height="16" rx="2" fill="#9fe3ff" opacity=".85"/>
      <path d="M40 36 H214 Q224 36 224 46 V52 H40 Z" fill="${c.color}"/><rect x="40" y="48" width="186" height="4" fill="${c.accent}"/>
      <rect x="56" y="52" width="150" height="6" fill="#2b2f3a"/>
      <rect x="216" y="40" width="8" height="6" rx="2" fill="#fff6c8"/>${big(70)}${big(190)}`;
    g = { front: 222, top: 37, bot: 57, bx0: 42, bx1: 222, wheels: [{ x: 70, y: 68, r: 27 }, { x: 190, y: 68, r: 27 }], ws: { x: 139, y: 25 }, door: { x: 126, y: 44 }, hood: { x: 200, y: 41 }, hl: [220, 43], tl: [46, 44] };
  } else {
    const s = SIDE[c.shape] || SIDE.sedan;
    const body = c.shape === "pickup"
      ? `<rect x="14" y="${s.lo - 6}" width="92" height="${s.hi - s.lo + 8}" rx="4" fill="${dark(c.color, 0.18)}"/>`
      : "";
    const win = s.cab.map(([x, y], i) => (i === 0 ? [x + 8, y - 2] : i === 3 ? [x - 8, y - 2] : [x + (i === 1 ? 6 : -6), y + 5]));
    inner = `${body}<path d="M14 ${s.hi - 2} V${s.lo + 4} Q14 ${s.lo - 2} 28 ${s.lo - 2} H210 Q226 ${s.lo - 2} 228 ${s.lo + 10} V${s.hi - 2} Q228 ${s.hi + 2} 222 ${s.hi + 2} H20 Q14 ${s.hi + 2} 14 ${s.hi - 2} Z" fill="${c.color}"/>
      <polygon points="${pts(s.cab)}" fill="${c.color}"/><polygon points="${pts(win)}" fill="#9fe3ff" opacity=".85"/>
      <rect x="14" y="${s.lo + 12}" width="214" height="3" fill="#000" opacity=".15"/>
      ${c.stripes ? `<rect x="14" y="${s.lo + 4}" width="214" height="5" fill="${c.stripes}"/>` : ""}
      ${c.spoiler ? `<rect x="14" y="${s.lo - 12}" width="22" height="4" rx="1" fill="${dark(c.color, 0.35)}"/><rect x="22" y="${s.lo - 8}" width="3" height="8" fill="${dark(c.color, 0.35)}"/>` : ""}
      <rect x="212" y="${s.lo + 4}" width="12" height="7" rx="2" fill="#fff6c8"/><rect x="14" y="${s.lo + 4}" width="7" height="8" rx="2" fill="#ff3b3b"/>
      ${wheel(62)}${wheel(182)}`;
    const w2 = win[2], w3 = win[3];
    g = { front: 226, top: s.lo - 2, bot: s.hi, bx0: 16, bx1: 226, wheels: [{ x: 62, y: 76, r: 13 }, { x: 182, y: 76, r: 13 }], ws: { x: (w2[0] + w3[0]) / 2 - 3, y: (w2[1] + w3[1]) / 2 + 2 }, door: { x: (s.cab[0][0] + s.cab[3][0]) / 2 + 2, y: (s.lo + s.hi) / 2 + 2 }, hood: { x: 206, y: s.lo + 1 }, hl: [218, s.lo + 7.5], tl: [17.5, s.lo + 8] };
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="-4 0 240 100" class="side-car" role="img" aria-label="${c.name}, side view"><ellipse cx="120" cy="92" rx="104" ry="5" fill="#000" opacity=".25"/><g>${inner}</g>${sideDamage(g, d)}${farmer ? farmerSide(c.shape === "tractor" || c.shape === "monster" ? 130 : 128, poseOf(c)) : ""}</svg>`;
}
