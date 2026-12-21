// Scoring for John Doedle: the more people give the same answer, the more points it earns.
// Used by the Cloudflare Worker (real scoring) and by the browser as an offline fallback.
import { normalize, loose, typoDistance, allowedTypos, suggestTypos, categoryHeads, promptWords } from "./text.js";

// ---------- levels ----------
// Krillion's points, flipped: the most common answer earns the most. `spaces` is how far the car drives
// for the answer (like Krillion's dive depth); seven John Does would be 35 spaces, the finish line.
// Levels are by RANK among a question's answers: 1 John Doe, 3 Average Joes, 5 Neighbors, 10 Strangers,
// and every other real answer is an Alien.
export const LEVELS = [
  { id: "johndoe", name: "John Doe", pts: 100, spaces: 5, emoji: "🟩", note: "the #1 answer", ranks: 1 },
  { id: "joe", name: "Average Joe", pts: 85, spaces: 4, emoji: "🟨", note: "a top 4 answer", ranks: 3 },
  { id: "neighbor", name: "Neighbor", pts: 60, spaces: 3, emoji: "🟧", note: "a top 9 answer", ranks: 5 },
  { id: "stranger", name: "Stranger", pts: 30, spaces: 2, emoji: "🟪", note: "a top 19 answer", ranks: 10 },
  { id: "alien", name: "Alien", pts: 10, spaces: 1, emoji: "👽", note: "further down the list", ranks: Infinity },
];
export const IMPOSTER = { id: "imposter", name: "Imposter", pts: 0, spaces: 0, emoji: "💥", note: "that doesn't answer the question" };
export const NOTHING = { id: "nothing", name: "Nothing", pts: 0, spaces: 0, emoji: "💥", note: "no answer entered" };
export const MAX_SPACES = 35; // 7 questions x 5 spaces
export const levelById = (id) => [...LEVELS, IMPOSTER, NOTHING].find((l) => l.id === id) || NOTHING;

// Which level an answer earns, from its rank (1 = most popular).
export function levelForRank(rank) {
  let upTo = 0;
  for (const l of LEVELS) {
    upTo += l.ranks;
    if (rank <= upTo) return l;
  }
  return LEVELS[LEVELS.length - 1];
}

export const MIN_LIVE = 3; // (kept for reference) player-made answers no longer change the ranking

// rows: [{ key, label, seedw, count }]. The ranking is FIXED: it comes only from each question's written order
// (seedw). Live player counts are still recorded, but they never move an answer up or down.
export function computeShares(rows) {
  const seedTotal = rows.reduce((n, r) => n + (r.seedw || 0), 0) || 1;
  const share = new Map();
  let top = 1e-9;
  for (const r of rows) {
    const s = (r.seedw || 0) / seedTotal;
    share.set(r.key, s);
    if (s > top) top = s;
  }
  return { share, top };
}

// Known answers, most popular first. Ties go to the higher starting weight, then alphabetical, so the order
// is the same in the browser and on the server.
export function ranked(rows) {
  const { share } = computeShares(rows);
  return rows
    .filter((r) => share.get(r.key) > 0)
    .sort((a, b) => share.get(b.key) - share.get(a.key) || (b.seedw || 0) - (a.seedw || 0) || (a.key < b.key ? -1 : 1));
}

// An answer that is not on the question's list has no rank: it is not accepted at all (see isListed).
export function levelFor(rows, key) {
  const i = ranked(rows).findIndex((r) => r.key === key);
  return i < 0 ? LEVELS[LEVELS.length - 1] : levelForRank(i + 1);
}

export function topLabels(rows, n = 3) {
  return ranked(rows).slice(0, n).map((r) => r.label);
}

// ---------- matching what the player typed to a known answer ----------
// Every accepted spelling (the answer, its aliases, answers players have given) points at one key.
export function buildIndex(question, rows = []) {
  const alias = new Map();
  for (const [label, , aliases = []] of question.answers) {
    const k = normalize(label);
    alias.set(k, k);
    for (const a of aliases) alias.set(normalize(a), k);
  }
  for (const r of rows) if (!alias.has(r.key)) alias.set(r.key, r.key);
  alias.loose = new Map(); // spaces / plural-insensitive spellings; two different answers sharing one are dropped
  for (const [spelling, key] of alias) {
    const l = loose(spelling);
    if (!alias.loose.has(l)) alias.loose.set(l, key);
    else if (alias.loose.get(l) !== key) alias.loose.set(l, null);
  }
  alias.heads = categoryHeads(question.prompt); // "soup" for "Name a type of soup": "chicken noodle soup" counts as "chicken noodle"
  alias.strip = [...new Set([...alias.heads, ...promptWords(question.prompt)])]; // words that may be trimmed off the ends of an answer
  return alias;
}

// Exact spelling first, then the closest known spelling within a few typos. Returns a key or null.
// Takes the words of the question ("soup", "state", "Taylor Swift", "Greek god") off either end of an answer, but never leaves it empty
// ("soup" alone stays "soup").
function withoutHeads(k, heads) {
  if (!heads || !heads.length) return k;
  const w = k.split(" ");
  while (w.length > 1 && heads.includes(w[w.length - 1])) w.pop();
  while (w.length > 1 && heads.includes(w[0])) w.shift();
  return w.join(" ");
}
// The listed answer closest to `k`. How many mistakes are forgiven also depends on the LISTED spelling, so a short answer is never
// matched loosely (two mistakes only when both words are 6+ letters, one when both are 4+). A tie between two DIFFERENT answers
// (niger / nigeria) is refused: null. In `suggest` mode the limits are a little looser and the first words must be close.
function nearest(index, k, limit, suggest = false) {
  if (!limit) return null;
  let bestD = limit + 1, keys = new Set();
  for (const [spelling, key] of index) {
    const minLen = Math.min(k.length, spelling.length);
    const cap = suggest ? (minLen >= 7 ? 3 : minLen >= 5 ? 2 : minLen >= 4 ? 1 : 0) : (minLen >= 6 ? 2 : minLen >= 4 ? 1 : 0);
    const lim = Math.min(limit, cap);
    const d = typoDistance(k, spelling);
    if (d > lim) continue;
    if (suggest) { // "chedar chese" must not become "cream cheese": the first words have to look alike
      const a = k.split(" ")[0], b = spelling.split(" ")[0];
      if (typoDistance(a, b) > Math.max(1, Math.floor(Math.max(a.length, b.length) / 3))) continue;
    }
    if (d < bestD) { bestD = d; keys = new Set([key]); } else if (d === bestD) keys.add(key);
  }
  return keys.size === 1 ? { key: [...keys][0], d: bestD } : null;
}
function bestOf(a, b) {
  if (a && b) return a.d < b.d ? a : b.d < a.d ? b : a.key === b.key ? a : null;
  return a || b;
}
export function resolveKey(index, raw) {
  const k = normalize(raw);
  if (!k) return null;
  if (index.has(k)) return index.get(k); // an exact answer from the list always wins
  const bare = withoutHeads(k, index.strip);
  if (bare !== k && index.has(bare)) return index.get(bare);
  const lk = loose(k), lb = loose(bare);
  if (index.loose.get(lk)) return index.loose.get(lk);
  if (bare !== k && index.loose.get(lb)) return index.loose.get(lb);
  const hit = bestOf(nearest(index, k, allowedTypos(k.length)), bare !== k ? nearest(index, bare, allowedTypos(bare.length)) : null);
  return hit ? hit.key : null;
}
// A near miss that is not accepted automatically but is clearly close to ONE answer: the label to offer as "Did you mean...?".
export function suggestFor(question, raw) {
  const index = buildIndex(question, []);
  if (resolveKey(index, raw) !== null) return null; // it is already accepted
  const k = normalize(raw);
  if (!k) return null;
  const bare = withoutHeads(k, index.strip);
  const hit = bestOf(nearest(index, k, suggestTypos(k.length), true), bare !== k ? nearest(index, bare, suggestTypos(bare.length), true) : null);
  if (!hit) return null;
  const ans = question.answers.find(([label]) => normalize(label) === hit.key);
  return ans ? ans[0] : null;
}

// ---------- offline fallback (browser, when the API is unreachable) ----------
export function seedRows(question) {
  return question.answers.map(([label, seedw]) => ({ key: normalize(label), label, seedw, count: 0 }));
}
// Only answers on a question's list (or a typo of one, or one of its aliases) are accepted. Anything else is shaken off.
export function isListed(question, raw) {
  return resolveKey(buildIndex(question, []), raw) !== null;
}
export function judgeLocal(question, raw) {
  const rows = seedRows(question);
  const key = resolveKey(buildIndex(question, rows), raw);
  if (!key) return { rejected: "notlisted" };
  const lvl = levelFor(rows, key);
  const row = rows.find((r) => r.key === key);
  return { valid: true, level: lvl.id, pts: lvl.pts, label: row ? row.label : String(raw).trim(), top: topLabels(rows) };
}

// Only the first part of a listed answer ("phil" for "phil mickelson", "grilled" for "grilled cheese"): close, but not specific enough
// to count. The game says "be more specific" and shakes it off. (A name everyone really uses on its own, like "tiger", is added to the
// answer as an alias instead, so it counts.)
export function isPartial(question, raw) {
  const index = buildIndex(question, []);
  if (resolveKey(index, raw) !== null) return false; // it is accepted: nothing to say
  const k = normalize(raw);
  if (k.length < 2) return false;
  for (const spelling of index.keys()) if (spelling.startsWith(k + " ")) return true;
  return false;
}
