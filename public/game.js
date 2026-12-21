import questions, { BASE_COUNT } from "./lib/bank.js";
import schedule from "./lib/schedule.js";
import fancy from "./lib/fancy.js";
import { rejectReason, REJECT_TEXT } from "./lib/rules.js";
import { planetInfo, planetPct, PLANET_BONUS } from "./lib/planets.js";
import { standing, BUCKETS } from "./lib/standing.js";
import { ROASTS, POOL } from "./lib/roasts.js";
import { isValidAnswer, normalize } from "./lib/text.js";
import { LEVELS, NOTHING, levelById, levelForRank, judgeLocal, isListed, suggestFor, isPartial } from "./lib/scoring.js";
import { CARS, LEVEL_ORDER, PIECE_ODDS, PRESTIGE_GAMES, carsOfLevel, carById, carSVG, carSideSVG, money } from "./cars.js";
import { createScene } from "./scene.js";

// ---------- settings ----------
const LAUNCH_DAY = "2026-11-02"; // game #1
const SECONDS = 25; // the obstacle on the road reaches your bumper when this runs out
const PER_DAY = 7;
const MAX_DAY = PER_DAY * 100; // a perfect day: every answer a John Doe
const STORE_KEY = "jd:v3";

const $ = (id) => document.getElementById(id);
const views = { intro: $("intro"), play: $("play"), results: $("results") };

// ---------- date + question selection ----------
// The game day rolls over at midnight US Eastern time (EST in winter, EDT in summer), for everyone.
const TZ = "America/New_York";
const ymdET = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
const todayET = () => ymdET();
const prevDay = (ds) => { const d = new Date(ds + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); };
const secondsToMidnightET = () => {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const v = (t) => Number(parts.find((p) => p.type === t).value);
  return 86400 - (v("hour") * 3600 + v("minute") * 60 + v("second"));
};
const dayIndex = (day) =>
  Math.max(0, Math.round((Date.parse(day + "T00:00:00Z") - Date.parse(LAUNCH_DAY + "T00:00:00Z")) / 86400000));
function mulberry32(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Everyone gets the same 7 questions on a given date. Each cycle walks the whole bank in a
// fresh shuffled order, so questions don't repeat until the bank is used up.
function pickCards(bank, day) {
  // A day written by the nightly question writer uses exactly the questions listed for it.
  const planned = schedule[day];
  if (planned) {
    const picked = planned.map((id) => bank.find((q) => q.id === id)).filter(Boolean);
    if (picked.length === PER_DAY) return picked;
  }
  bank = bank.slice(0, BASE_COUNT); // otherwise rotate through the original questions, so newer ones never reshuffle other days
  const idx = dayIndex(day);
  const daysPerCycle = Math.max(1, Math.floor(bank.length / PER_DAY));
  const rand = mulberry32(Math.floor(idx / daysPerCycle) + 1);
  const order = bank.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const pos = idx % daysPerCycle;
  return order.slice(pos * PER_DAY, pos * PER_DAY + PER_DAY).map((i) => bank[i]);
}

// ---------- saved state ----------
function uid() {
  const a = new Uint8Array(12);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
}
const repairCost = () => carById(state.wallet.car).repair || 25; // dollars per pothole: depends on the car you drive (see cars.js)
const zeroPieces = () => Object.fromEntries(LEVEL_ORDER.map((l) => [l, 0]));
// hits = unrepaired crashes, boxes = unopened mystery boxes, pieces = loose puzzle pieces per level, progress = pieces put toward each car
const newWallet = () => ({ spent: 0, owned: ["rusty"], car: "rusty", hits: 0, boxes: 0, pieces: zeroPieces(), progress: {}, perfect: 0 });
function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY));
    if (s && s.player) {
      s.wallet = { ...newWallet(), ...(s.wallet || {}) };
      s.wallet.pieces = { ...zeroPieces(), ...(s.wallet.pieces || {}) };
      s.wallet.progress = s.wallet.progress || {};
      s.planet = s.planet || 1;
      s.wallet.owned = s.wallet.owned.map((id) => (id === "ufo" ? "tractor" : id)); // the UFO became the tractor
      if (s.wallet.car === "ufo") s.wallet.car = "tractor";
      if (!s.wallet.owned.includes("rusty")) s.wallet.owned.unshift("rusty");
      if (!s.wallet.owned.includes(s.wallet.car)) s.wallet.car = "rusty";
      return s;
    }
  } catch {}
  return { player: uid(), days: {}, streak: { count: 0, best: 0, last: null }, wallet: newWallet(), planet: 1 };
}
const state = loadState();
const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch {} };

const day = todayET();
const gameNo = dayIndex(day) + 1;
// Wipes one day of this browser's saved game (answers, bonuses, repair bill) so it can be played again.
// Money earned that day goes away; cars already bought are kept (cash never goes below zero).
function wipeDay(dayKey) {
  const old = state.days[dayKey];
  if (!old) return false;
  if (old.bill) state.wallet.spent = Math.max(0, state.wallet.spent - old.bill.paid); // give back what repairs cost
  else state.wallet.hits = Math.max(0, (state.wallet.hits || 0) - (old.crashes || 0));
  if (old.perfectCounted) state.wallet.perfect = Math.max(0, (state.wallet.perfect || 0) - 1);
  // keep the streak reward already handed out, so the same day doesn't give a second mystery box
  state.days[dayKey] = { answers: [], startedAt: null, ...(old.reward ? { reward: old.reward } : {}) };
  if (old.done && state.streak.last === dayKey) {
    if (state.streak.count > 1) { state.streak.count -= 1; state.streak.last = prevDay(dayKey); }
    else { state.streak.count = 0; state.streak.last = null; }
  }
  const earned = Object.values(state.days).reduce((n, d) => n + (d.answers || []).reduce((m, a) => m + (a.pts || 0), 0) + (d.bonus || 0) + (d.carBonus || 0) + (d.planetBonus || 0), 0);
  if (state.wallet.spent > earned) state.wallet.spent = earned;
  save();
  return true;
}
// Visit /?reset=today to wipe today's game in this browser and play it again.
if (new URLSearchParams(location.search).get("reset") === "today") {
  wipeDay(day);
  history.replaceState(null, "", location.pathname);
}
// A one-off reset for everybody: when a day gets a new version of the game, set the day and bump the id. The first time a
// browser opens the game on that day, that day's game is wiped (once) so people can replay it with the new features.
const GLOBAL_RESET = { day: "2026-11-06", id: 1 };
let resetNotice = false;
if (GLOBAL_RESET.day === day && state.resetSeen !== GLOBAL_RESET.id) {
  resetNotice = wipeDay(day) && (state.days[day].answers || []).length === 0;
  state.resetSeen = GLOBAL_RESET.id;
  save();
}
const today = (state.days[day] ||= { answers: [], startedAt: null });
const todaysQs = pickCards(questions, day);
const scene = createScene($("scene"), null); // the driving scene (purely visual)

// Cash: every dollar you've ever earned, minus what you've spent in the shop.
const earnedIn = (d) => (d.answers || []).reduce((n, a) => n + (a.pts || 0), 0);
const cashIn = (d) => earnedIn(d) + (d.bonus || 0) + (d.carBonus || 0) + (d.planetBonus || 0); // a day's answers plus streak, car and planet bonuses
const lifetimeEarned = () => Object.values(state.days).reduce((n, d) => n + cashIn(d), 0);
const balance = () => lifetimeEarned() - state.wallet.spent;
let finaleOn = false; // true while the end-of-game scene plays
let holdWallet = null; // while the end-of-game scene plays, the header keeps showing your cash from before it
const renderWallet = () => { const shown = holdWallet !== null ? holdWallet : balance(); $("wallet").textContent = money(shown); $("wallet").classList.toggle("neg", shown < 0); if (typeof renderShopCta === "function") renderShopCta(); if (typeof renderDayWallet === "function" && holdWallet === null) renderDayWallet(); };

scene.setCar(state.wallet.car);
scene.setDamage(state.wallet.hits || 0);
window.__jd = { scene, state }; // handy for tests and for poking around in the console

// ---------- scoring ----------
async function judge(question, answer) {
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 12000);
    const res = await fetch("api/answer", { // relative, so it also works at thedailystation.com/johndoedle/
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ player: state.player, day, q: question.id, answer }),
      signal: ctl.signal,
    });
    clearTimeout(t);
    if (res.ok) return await res.json();
    if (res.status === 429) {
      const body = await res.json().catch(() => ({}));
      return { rateLimited: true, which: body.which || "", retryAfter: Number(body.retryAfter) || 60 };
    }
  } catch {} // no backend or it's down: score offline against the seed answers
  return judgeLocal(question, answer);
}

// ---------- UI helpers ----------
const show = (name) => {
  for (const [k, el] of Object.entries(views)) el.hidden = k !== name;
  document.body.classList.toggle("on-results", name === "results");
};
const fmt = (p) => (p > 0 ? `+${money(p)}` : "$0");
function updateStreak() {
  const yesterday = prevDay(day);
  const { count, last } = state.streak;
  $("streak").textContent = last === day || last === yesterday ? count : 0;
}

// ---------- playing ----------
let tick = null, cur = 0, running = 0, locked = false, shownAt = 0; // shownAt: when the current question appeared

function showCard() {
  cur = today.answers.length;
  if (cur >= PER_DAY) return finish();
  locked = false;
  shownAt = performance.now();
  show("play");
  scene.setPhase(Math.min(6, Math.round((cur * 6) / (PER_DAY - 1))));
  $("feedback").hidden = true;
  $("judging").hidden = true;
  $("answer-form").hidden = false;
  $("answer").value = "";
  $("answer").disabled = false;
  $("submit").disabled = false;
  $("answer").removeAttribute("aria-invalid");
  $("answer-hint").hidden = true;
  setGhost(null);
  $("qnum").textContent = `Question ${cur + 1} of ${PER_DAY}`;
  $("running").textContent = `${money(running)} today`;
  $("prompt").textContent = fancy[todaysQs[cur].id] || todaysQs[cur].prompt; // the fancy wording; the plain one is revealed after you answer
  $("prompt").classList.toggle("long", $("prompt").textContent.length > 70);
  if (today.answers.length === 0 && today.walletStart === undefined) { today.walletStart = balance(); save(); } // the cash you had before today's game
  if (!today.startedAt) { today.startedAt = Date.now(); save(); }
  // An obstacle appears on the horizon. It reaches your bumper when the time runs out.
  scene.beginQuestion({ startedAt: today.startedAt, durationMs: SECONDS * 1000, index: cur });
  $("answer").focus();
  clearInterval(tick);
  tick = setInterval(frame, 100);
  frame();
  syncHeaderButtons();
  layoutScene();
}

// Start the road just below the question panel so the obstacle is visible for the whole countdown.
function layoutScene() {
  if (views.play.hidden || !$("feedback").hidden) return; // measure with the question showing; keep that layout during the result
  requestAnimationFrame(() => scene.setHorizon($("play").getBoundingClientRect().bottom + 22));
}
window.addEventListener("resize", layoutScene);

function frame() {
  const left = SECONDS * 1000 - (Date.now() - today.startedAt);
  const secs = Math.max(0, Math.ceil(left / 1000));
  $("timer-text").textContent = secs;
  const bar = $("timer-bar");
  bar.style.transform = `scaleX(${Math.max(0, left) / (SECONDS * 1000)})`;
  bar.classList.toggle("low", secs <= 12 && secs > 6);
  bar.classList.toggle("critical", secs <= 6);
  if (left <= 0) lockIn(true);
}

// Manual submit: a non-answer is rejected (shake) and the timer keeps running.
const shownText = (q) => fancy[q.id] || q.prompt; // the wording the player actually sees
// Something that can't be an answer (not a word, or a word from the question): clear the box, shake the bar, keep the clock running.
// A near-miss suggestion ("Did you mean Oxygen?") lives in the answer bar as grey text: clicking the bar or pressing Enter fills it in
// (the player can still edit it), and pressing Enter again submits it.
const DEFAULT_PLACEHOLDER = "Type your answer...";
let ghost = null;
const SMALL = new Set(["van", "von", "de", "of", "the", "and", "la", "le", "du", "da", "in", "on", "a"]);
const niceLabel = (s) => String(s).split(" ").map((w, i) => (i && SMALL.has(w) ? w : w.replace(/^[a-z]/, (c) => c.toUpperCase()))).join(" "); // "ludwig van beethoven" -> "Ludwig van Beethoven"
function setGhost(label) {
  const input = $("answer");
  ghost = label ? niceLabel(label) : null;
  input.placeholder = ghost ? `Did you mean?: ${ghost}` : DEFAULT_PLACEHOLDER; // grey text in the bar; filling it in writes only the word
  input.classList.toggle("ghosting", !!ghost);
}
function acceptGhost() { // true if it filled the suggestion in (so this click / Enter should not submit)
  const input = $("answer");
  if (!ghost || input.value.trim()) return false;
  input.value = ghost;
  setGhost(null);
  $("answer-hint").hidden = true; // the answer is ready: the red note has done its job
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);
  return true;
}
function shakeOff(reason, suggestion) {
  const input = $("answer"), form = $("answer-form");
  input.value = "";
  setGhost(suggestion || null);
  $("answer-hint").textContent = REJECT_TEXT[reason] || REJECT_TEXT.notword;
  $("answer-hint").hidden = false;
  form.classList.remove("shake");
  void form.offsetWidth; // restart the animation
  form.classList.add("shake");
  input.focus();
}
// The browser rejects answers that are not on the list by itself, so it also reports them (no player id) for the nightly misses report.
function reportMiss(q, answer) {
  try { fetch("api/miss", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ day, q, answer: String(answer).trim().slice(0, 60) }), keepalive: true }).catch(() => {}); } catch {}
}
function trySubmit() {
  if (locked) return;
  const value = $("answer").value;
  const reason = rejectReason(value, shownText(todaysQs[cur]), todaysQs[cur].prompt);
  if (reason) return shakeOff(reason);
  // Only answers on the question's list count. Anything else shakes off and the clock keeps running, so running out of time
  // is the only way to score nothing.
  if (!isListed(todaysQs[cur], value)) {
    reportMiss(todaysQs[cur].id, value); // tell the server (anonymously) so the nightly job can report missing answers
    const near = suggestFor(todaysQs[cur], value); // a clear misspelling: offer the answer it looks like
    if (near) return shakeOff("notlisted", near);
    return shakeOff(isPartial(todaysQs[cur], value) ? "specific" : "notlisted"); // only the first name / first word: be more specific
  }
  return lockIn();
}

async function lockIn(timedOut = false) {
  if (locked) return;
  locked = true;
  clearInterval(tick);
  $("answer-hint").hidden = true; // the "not one of the answers" note must not stay on the result card
  setGhost(null);
  const typed = $("answer").value.trim();
  const raw = !timedOut && isValidAnswer(typed) ? typed : ""; // out of time = you hit the obstacle, whatever you'd typed
  const q = todaysQs[cur];
  $("answer").disabled = true;
  $("submit").disabled = true;
  if (!timedOut) scene.hold(); // the obstacle waits while the answer is being checked

  let result = { level: NOTHING.id, pts: NOTHING.pts, label: "", top: [] };
  if (raw) {
    $("judging").hidden = false;
    result = await judge(q, raw);
    $("judging").hidden = true;
  }

  if (result.rejected) {
    const timeLeft = SECONDS * 1000 - (Date.now() - today.startedAt);
    if (!timedOut && timeLeft > 0) {
      // The server says it isn't a word (or uses a word from the question): shake it off and carry on.
      locked = false;
      scene.resume();
      $("answer").disabled = false;
      $("submit").disabled = false;
      tick = setInterval(frame, 100);
      syncHeaderButtons();
      shakeOff(result.rejected);
      return;
    }
    result = { level: NOTHING.id, pts: NOTHING.pts, label: "", top: [] }; // the clock ran out while it was being checked
  }

  if (result.rateLimited) {
    const timeLeft = SECONDS * 1000 - (Date.now() - today.startedAt);
    if (!timedOut && timeLeft > 0) {
      // Too many requests: let them try again while the clock is still running.
      locked = false;
      scene.resume();
      $("answer").disabled = false;
      $("submit").disabled = false;
      const daily = result.which.endsWith("-day");
      const wait = result.retryAfter >= 90 ? `${Math.ceil(result.retryAfter / 60)} minutes` : `${result.retryAfter} seconds`;
      $("answer-hint").textContent = daily
        ? "You've reached today's limit for answers. Come back tomorrow."
        : `Too many answers right now. Wait about ${wait} and try again.`;
      $("answer-hint").hidden = false;
      $("answer").focus();
      tick = setInterval(frame, 100);
      syncHeaderButtons();
      return;
    }
    result = { level: NOTHING.id, pts: NOTHING.pts, label: "", top: [], limited: true };
  }

  // Any points at all: you swerve clear. No points (wrong answer or out of time): you hit the obstacle.
  const lvl = levelById(result.level);
  const crashed = result.pts <= 0;
  today.answers.push({ raw, level: result.level, pts: result.pts, label: result.label, top: result.top || [], crash: crashed });
  if (crashed) { today.crashes = (today.crashes || 0) + 1; state.wallet.hits = (state.wallet.hits || 0) + 1; }
  today.startedAt = null;
  running += result.pts;
  save();
  if (crashed) {
    scene.resolve(false, { damage: state.wallet.hits });
    scene.say(timedOut ? "TOO SLOW! POTHOLE!" : "WRONG TURN! POTHOLE!", true);
  } else {
    scene.resolve(true, { spaces: lvl.spaces });
    scene.say(`SWERVED! +${money(result.pts)}`);
  }
  renderWallet();

  $("answer-form").hidden = true;
  $("running").textContent = `${money(running)} today`;
  $("fb-pts").textContent = fmt(result.pts);
  $("fb-pts").className = `pts lvl-${lvl.id}`;
  $("fb-level").textContent = crashed
    ? `💥 Pothole · ${timedOut ? "out of time" : "couldn't be scored"}`
    : `${lvl.emoji} ${lvl.name}`;
  $("fb-text").textContent = timedOut
    ? `You ran out of time and hit a pothole.`
    : result.limited
      ? `Too many requests, so this answer couldn't be scored. You hit a pothole.`
      : result.level === "johndoe"
        ? `"${result.label}" is the #1 answer. You swerved clear!`
        : `"${result.label}" is ${lvl.note}. You swerved clear.`;
  $("fb-plain").textContent = `In plain English: ${q.prompt}`;
  $("next").textContent = today.answers.length >= PER_DAY ? "See results" : "Next question";
  $("feedback").hidden = false;
  syncHeaderButtons();
  $("next").focus();
}

function finish() {
  clearInterval(tick);
  scene.clearObstacle();
  scene.setHorizon(null);
  let fresh = false, dmg = 0;
  if (!today.done) {
    fresh = true;
    if (today.answers.length > PER_DAY) today.answers.length = PER_DAY; // a game saved when days had 10 questions
    today.done = true;
    const yesterday = prevDay(day);
    const s = state.streak;
    if (s.last !== day) {
      if (s.last !== yesterday) s.froze = false; // a fresh streak gets its own one-time freeze
      s.count = s.last === yesterday ? s.count + 1 : 1;
      s.best = Math.max(s.best, s.count);
      s.last = day;
    }
    const before = balance(); // your cash from before today's bonus and repairs
    const base = earnedIn(today);
    today.bonus = Math.round((base * ((today.reward && today.reward.pct) || 0)) / 100); // streak bonus
    const car = carById(state.wallet.car);
    today.carPct = car.mult || 0; today.carName = car.name; // the equipped car's multiplier
    today.carBonus = Math.round(((base + today.bonus) * today.carPct) / 100);
    today.planetPct = planetPct(state.planet); // +25% for every planet you've reached
    today.planetBonus = Math.round(((base + today.bonus + today.carBonus) * today.planetPct) / 100);
    // A perfect game (7 of 7 John Does) counts toward the next planet once you own the Midnight Monster Tractor.
    if (state.wallet.owned.includes("monster") && today.answers.length >= PER_DAY && today.answers.every((a) => a.level === "johndoe")) {
      state.wallet.perfect = Math.min(PRESTIGE_GAMES, (state.wallet.perfect || 0) + 1);
      today.perfectCounted = true;
    }
    // The car is repaired automatically and the full bill comes out of your cash. If it is more than you have, your cash goes negative.
    dmg = state.wallet.hits || 0;
    const each = repairCost();
    const owed = dmg * each;
    const paid = owed;
    state.wallet.spent += paid;
    state.wallet.hits = 0;
    today.bill = { owed, paid, hits: dmg, each };
    save();
    syncDebt();
    holdWallet = before;
  }
  updateStreak();
  renderWallet();
  renderResults(fresh, dmg);
  syncRepair();
}


// ---------- end-of-game scene: winnings, then the car's damage, then an automatic repair ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const reduceMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function countTo(el, from, to, ms) {
  return new Promise((res) => {
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      el.textContent = money(Math.round(from + (to - from) * e));
      if (k < 1) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
}
function burst(host, emoji, n, spread = 140) {
  for (let i = 0; i < n; i++) {
    const p = document.createElement("span");
    p.className = "fx-bit";
    p.textContent = emoji[i % emoji.length];
    const ang = Math.random() * Math.PI * 2, dist = spread * (0.4 + Math.random() * 0.7);
    p.style.setProperty("--dx", `${Math.cos(ang) * dist}px`);
    p.style.setProperty("--dy", `${Math.sin(ang) * dist - 30}px`);
    p.style.setProperty("--rot", `${(Math.random() - 0.5) * 540}deg`);
    p.style.left = "50%"; p.style.top = "50%";
    host.append(p);
    setTimeout(() => p.remove(), 1500);
  }
}

// ---------- tool sounds (made with the Web Audio API, no files) ----------
let actx = null;
let muted = false;
try { muted = localStorage.getItem("jd:mute") === "1"; } catch {}
function ensureAudio() {
  try {
    if (!actx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) actx = new AC(); }
    if (actx && actx.state === "suspended") actx.resume();
  } catch {}
}
document.addEventListener("pointerdown", ensureAudio);
document.addEventListener("keydown", ensureAudio);
function tone(freq, dur, { type = "sine", vol = 0.2, slide = 0, at = 0 } = {}) {
  if (!actx || muted) return;
  const t = actx.currentTime + at, o = actx.createOscillator(), g = actx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(actx.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, { vol = 0.2, freq = 2000, q = 1, at = 0, type = "bandpass" } = {}) {
  if (!actx || muted) return;
  const t = actx.currentTime + at, len = Math.max(1, Math.floor(actx.sampleRate * dur));
  const buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
  src.buffer = buf; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(f).connect(g).connect(actx.destination);
  src.start(t);
}
const sfx = {
  // tool sounds for the end-of-game repair scene
  ratchet() { for (let i = 0; i < 5; i++) { noise(0.025, { vol: 0.16, freq: 3200, q: 4, at: i * 0.07 }); tone(1500 + i * 60, 0.03, { type: "square", vol: 0.05, at: i * 0.07 }); } },
  clang() { noise(0.05, { vol: 0.3, freq: 1800, q: 0.8 }); tone(180, 0.1, { vol: 0.25, slide: 0.5 }); [1180, 1760, 2650].forEach((f, i) => tone(f, 0.45 - i * 0.1, { vol: 0.1 - i * 0.02, slide: 0.98 })); },
  whirr() { tone(220, 0.55, { type: "sawtooth", vol: 0.07, slide: 2.6 }); tone(330, 0.55, { type: "sawtooth", vol: 0.04, slide: 0.5, at: 0.3 }); noise(0.5, { vol: 0.06, freq: 2500, q: 0.7 }); },
  spray() { tone(900, 0.025, { type: "square", vol: 0.05 }); noise(0.4, { vol: 0.22, freq: 4200, type: "highpass", at: 0.02 }); noise(0.2, { vol: 0.1, freq: 7000, type: "highpass", at: 0.3 }); },
  crackle() { for (let i = 0; i < 9; i++) noise(0.012 + Math.random() * 0.02, { vol: 0.12 + Math.random() * 0.12, freq: 2500 + Math.random() * 4000, q: 0.6, at: Math.random() * 0.4 }); tone(110, 0.4, { type: "sawtooth", vol: 0.03 }); },
  drill() { for (let i = 0; i < 6; i++) tone(520 + (i % 2) * 40, 0.05, { type: "sawtooth", vol: 0.06, at: i * 0.045 }); noise(0.3, { vol: 0.07, freq: 3500, q: 1.5 }); },
  clunk() { tone(140, 0.18, { vol: 0.3, slide: 0.4 }); noise(0.08, { vol: 0.2, freq: 600, q: 0.8 }); tone(90, 0.2, { vol: 0.2, slide: 0.6, at: 0.1 }); },
  poof() { noise(0.4, { vol: 0.28, freq: 700, type: "lowpass" }); tone(240, 0.3, { vol: 0.22, slide: 0.35 }); },
  ding() { tone(1318, 0.5, { vol: 0.2 }); tone(1760, 0.8, { vol: 0.18, at: 0.12 }); },
  tada() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.4, { type: "triangle", vol: 0.16, at: i * 0.09 })); },
  whoosh(dur = 1.8) { // a rising swoosh while the score line slides across the graph
    if (!actx || muted) return;
    const t = actx.currentTime, len = Math.floor(actx.sampleRate * dur);
    const buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
    src.buffer = buf; f.type = "bandpass"; f.Q.value = 3;
    f.frequency.setValueAtTime(350, t); f.frequency.exponentialRampToValueAtTime(3200, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.28, t + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(actx.destination); src.start(t);
    tone(180, dur, { type: "sine", vol: 0.07, slide: 5 });
  },
  cash() { tone(1568, 0.1, { type: "square", vol: 0.08 }); tone(2093, 0.4, { type: "square", vol: 0.08, at: 0.09 }); },
};
// each step: [comic word, sound, effect emojis flying out of the cloud]. The tools do their jobs on the car one mess at a time.
const FIGHT = [
  ["CLANG!", "clang", ["💥", "⭐"]], ["CLICK-CLICK!", "ratchet", ["🔩", "✨"]], ["WHIRRR!", "whirr", ["✨", "💫"]],
  ["PSSSHT!", "spray", ["🎨", "💨"]], ["ZZZAP!", "crackle", ["🔥", "✨", "⚡"]], ["BRRRT!", "drill", ["🔩", "⚙️"]],
  ["BANG!", "clang", ["💥", "⭐"]], ["TIGHTEN!", "ratchet", ["🔩", "✨"]], ["BUFF!", "whirr", ["✨", "💫"]],
  ["SPRAY!", "spray", ["🎨", "💨"]], ["SIZZLE!", "crackle", ["🔥", "✨", "⚡"]], ["CLUNK!", "clunk", ["🧰", "✨"]],
];

// A classic cartoon fight cloud, but the things flying out of it are tools (wrench, hammer, power buffer, spray gun, welding torch, screwdriver, sandpaper, toolbox) held by gloved arms.
function scuffleSVG() {
  const blobs = [[100, 70, 44], [68, 58, 28], [134, 56, 30], [62, 88, 27], [140, 90, 29], [100, 102, 30], [100, 40, 26], [84, 72, 26], [118, 72, 26]];
  const out = blobs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 1.5}" fill="#8c7357" stroke="#8c7357" stroke-width="4"/>`).join("");
  const fill = blobs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ecd9bd"/>`).join("");
  const swirl = `<g fill="none" stroke="#c9ae8a" stroke-width="3" stroke-linecap="round"><path d="M70 62 q12 -16 28 -4"/><path d="M108 52 q18 -6 24 10"/><path d="M80 94 q14 10 30 2"/><path d="M118 88 q12 -2 16 -14"/><circle cx="100" cy="72" r="13"/></g>`;
  const skin = "#f2a65a", ink = "#3b2a1a"; // work gloves
  const em = (e) => `<text x="1" y="9" font-size="26" text-anchor="middle">${e}</text>`;
  const st = `stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"`;
  const T = { // every tool is drawn pointing along +x, centred near (0,0)
    wrench: em("🔧"), hammer: em("🔨"), screwdriver: em("🪛"), toolbox: em("🧰"),
    buffer: `<rect x="-4" y="-3" width="18" height="6" rx="2" fill="#e5483b" ${st}/><rect x="14" y="-9" width="5" height="18" rx="2" fill="#555" ${st}/><ellipse class="spin" cx="21" cy="0" rx="3" ry="11" fill="#ffd23f" ${st}/><rect x="-9" y="-6" width="7" height="12" rx="3" fill="#2b2f3a" ${st}/>`,
    spraygun: `<path d="M-8 -5 H10 L16 -2 V3 H10 L8 10 H0 L2 3 H-8 Z" fill="#2f8f5b" ${st}/><rect x="16" y="-1.5" width="6" height="3" fill="#bbb" ${st}/><rect x="-6" y="-12" width="12" height="8" rx="2" fill="#7fd3ff" ${st}/>`,
    torch: `<rect x="-10" y="-3.5" width="20" height="7" rx="3" fill="#c9302c" ${st}/><rect x="10" y="-2" width="12" height="4" fill="#9aa0a8" ${st}/><path class="flame" d="M22 0 q8 -7 15 0 q-7 7 -15 0 Z" fill="#6ee7ff" stroke="#fff" stroke-width="1.5"/>`,
    sandpaper: `<rect x="-12" y="-9" width="24" height="18" rx="3" fill="#d9b26b" ${st}/><rect x="-12" y="-9" width="24" height="7" rx="3" fill="#5f6b7a" ${st}/><g fill="#8a6a32"><circle cx="-6" cy="3" r="1"/><circle cx="0" cy="5" r="1"/><circle cx="6" cy="2" r="1"/><circle cx="-2" cy="1" r="1"/></g>`,
    putty: `<rect x="-11" y="-3" width="9" height="6" rx="2" fill="#2b2f3a" ${st}/><path d="M-2 -6 H20 L24 0 L20 6 H-2 Z" fill="#cfd5dc" ${st}/>`,
  };
  const arm = (tool) => `<rect x="0" y="-5" width="24" height="10" rx="5" fill="#3f5aa8" stroke="${ink}" stroke-width="1.5"/><rect x="0" y="-5.5" width="9" height="11" rx="3" fill="#c9302c" stroke="${ink}" stroke-width="1.5"/><circle cx="27" cy="0" r="7.5" fill="${skin}" stroke="${ink}" stroke-width="1.5"/><g transform="translate(34 0)">${tool}</g>`;
  const boot = `<rect x="0" y="-6" width="16" height="12" rx="3" fill="#3f5aa8" stroke="#223c75" stroke-width="1.5"/><path d="M14 -8 H31 Q38 -8 38 0 Q38 8 31 8 H14 Z" fill="#7a4a24" stroke="#3b2412" stroke-width="2"/>`;
  const hat = `<path d="M0 -13 Q20 -13 20 0 Q20 13 0 13 Z" fill="#ffd23f" stroke="#a37a00" stroke-width="2"/><rect x="-3" y="-15" width="6" height="30" rx="2" fill="#f2b600" stroke="#a37a00" stroke-width="1.5"/>`;
  const limbs = [
    [-140, arm(T.hammer), 0.0, 0.26], [-48, arm(T.spraygun), 0.1, 0.3], [18, arm(T.buffer), 0.05, 0.34], [150, arm(T.wrench), 0.15, 0.28],
    [102, arm(T.torch), 0.2, 0.32], [-92, hat, 0.12, 0.36], [196, arm(T.screwdriver), 0.18, 0.27], [60, arm(T.putty), 0.08, 0.31],
    [-8, boot, 0.14, 0.3], [128, arm(T.sandpaper), 0.22, 0.29], [-118, arm(T.toolbox), 0.06, 0.33],
  ].map(([a, shape, delay, dur]) => `<g transform="translate(100 70) rotate(${a})"><g class="poke" style="animation-delay:${delay}s;animation-duration:${dur}s"><g transform="translate(52 0)">${shape}</g></g></g>`).join("");
  const stars = `<text class="twinkle" x="14" y="26" font-size="22">⚙️</text><text class="twinkle" x="168" y="30" font-size="18" style="animation-delay:.2s">🔩</text><text class="twinkle" x="176" y="124" font-size="20" style="animation-delay:.35s">✨</text><text class="twinkle" x="6" y="118" font-size="16" style="animation-delay:.1s">⚡</text>`;
  return `<svg viewBox="0 0 200 140" aria-hidden="true">${limbs}<g class="cloud">${out}${fill}${swirl}</g>${stars}</svg>`;
}
function comicWord(host, text) {
  const w = document.createElement("span");
  w.className = "bam";
  w.textContent = text;
  w.style.left = `${15 + Math.random() * 70}%`;
  w.style.top = `${Math.random() * 70}%`;
  w.style.setProperty("--r", `${(Math.random() - 0.5) * 30}deg`);
  host.append(w);
  setTimeout(() => w.remove(), 700);
}
async function repairScuffle(host, layers, box, showClean) {
  const sc = document.createElement("div");
  host.classList.add("fighting");
  sc.className = "scuffle in";
  sc.innerHTML = scuffleSVG();
  host.append(sc);
  sfx.poof();
  await sleep(380);
  // the car's damage groups (dmg d1..dN): the worst mess (highest number) gets fixed first, one per tool action
  const mess = [...box.querySelectorAll(".dmg")]
    .map((g) => ({ g, n: +((g.getAttribute("class") || "").match(/\bd(\d+)\b/) || [0, 0])[1] }))
    .sort((a, b) => b.n - a.n)
    .map((m) => m.g);
  mess.forEach((g) => { g.style.transition = "opacity .35s"; });
  const steps = 12, first = 1, span = steps - 3; // the last steps polish the finished car
  for (let step = 0; step < steps; step++) {
    const [word, sound, bits] = FIGHT[step % FIGHT.length];
    sfx[sound]();
    comicWord(sc, word);
    burst(sc, bits, 4, 70);
    mess.forEach((g, i) => { if (step === first + Math.floor((i * span) / mess.length)) g.style.opacity = "0"; });
    await sleep(240);
  }
  mess.forEach((g) => { g.style.opacity = "0"; });
  sfx.clunk();
  sc.classList.remove("in");
  sc.classList.add("out");
  sfx.poof();
  await sleep(300);
  showClean(); // swap in the repaired car while the cloud blows away
  await sleep(250);
  sc.remove();
  host.classList.remove("fighting");
}

// ---------- the "where you rank" graph that the car morphs into ----------
async function loadStanding() {
  try {
    const res = await fetch("api/score", { // relative, like api/answer, so it works at thedailystation.com/johndoedle/
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ player: state.player, day, score: total() }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const mine = Number.isInteger(data.score) ? data.score : total(); // the server keeps your first score for the day
    const st = standing(mine, data.counts, PER_DAY, data.sim || 0);
    st.score = mine;
    st.pct = Math.min(99, st.pct); // never claim you beat literally everyone
    today.pct = st.pct;
    save();
    return st;
  } catch { return null; }
}
// smooth curve through the bar tops
function curvePath(pts) {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6}, ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6}, ${p2[0]} ${p2[1]}`;
  }
  return d;
}
function buildChart(host, st) {
  const L = 16, R = 304, W = R - L, base = 128, top = 26;
  const maxBar = Math.max(...st.bars);
  const pts = st.bars.map((v, i) => [L + ((i + 0.5) / BUCKETS) * W, base - (v / maxBar) * (base - top)]);
  const curve = curvePath([[L, base], ...pts, [R, base]]);
  const area = `${curve} L${R} ${base} L${L} ${base} Z`;
  const target = L + ((st.score ?? total()) / st.max) * W;
  host.innerHTML = `<svg viewBox="0 0 320 170" width="100%">
    <defs><clipPath id="chart-clip"><rect id="chart-clip-rect" x="0" y="0" width="${L}" height="170"/></clipPath>
      <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity=".06"/></linearGradient>
      <linearGradient id="chart-hit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5dffb0" stop-opacity=".7"/><stop offset="1" stop-color="#2f9e63" stop-opacity=".15"/></linearGradient></defs>
    <g id="chart-body">
    <path d="${area}" fill="url(#chart-fill)" stroke="rgba(255,255,255,.75)" stroke-width="1.5"/>
    <path d="${area}" fill="url(#chart-hit)" clip-path="url(#chart-clip)"/>
    </g>
    <path d="M${L} ${base} H${R}" stroke="rgba(255,255,255,.7)" stroke-width="1.5"/>
    <g font-family="system-ui,sans-serif" font-size="9" font-weight="700" fill="rgba(255,255,255,.85)" text-anchor="middle"><text x="${L}" y="144">$0</text><text x="${(L + R) / 2}" y="144">${money(st.max / 2)}</text><text x="${R}" y="144">${money(st.max)}</text></g>
    <g id="chart-line" transform="translate(${L} 0)">
      <line x1="0" y1="14" x2="0" y2="${base}" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="0" cy="14" r="5" fill="#ffd23f" stroke="#fff" stroke-width="2"/>
      <g id="chart-bubble"><rect id="chart-bubble-bg" x="-30" y="-14" width="60" height="19" rx="9" fill="#ffd23f"/><text id="chart-bubble-text" x="0" y="-1" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" font-weight="900" fill="#1d2433">0%</text></g>
    </g></svg>`;
  return { L, R, target, setX(x, pct) {
    host.querySelector("#chart-line").setAttribute("transform", `translate(${x} 0)`);
    host.querySelector("#chart-clip-rect").setAttribute("width", String(x));
    host.querySelector("#chart-bubble-text").textContent = `${pct}%`;
    const bubble = host.querySelector("#chart-bubble");
    bubble.setAttribute("transform", `translate(${x < 33 ? 33 - x : x > 287 ? 287 - x : 0} 12)`); // keep the label inside the graph
  } };
}
function slideLine(chart, pct, ms) {
  return new Promise((res) => {
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; // ease in and out
      chart.setX(chart.L + (chart.target - chart.L) * e, Math.round(pct * e));
      if (k < 1) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
}
const setStanding = (el, st) => { el.innerHTML = ""; el.append(document.createTextNode(`📊 You beat ${st.pct}% of players today`)); };
// the big number that appears over the finished graph: the share of players you beat today
function showBigPct(st, animate) {
  const box = $("finale-car");
  box.querySelector(".finale-pct")?.remove();
  const el = document.createElement("div");
  el.className = "finale-pct";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<b>${st.pct}%</b><small>of players beaten today</small>`;
  box.append(el);
  if (animate) { void el.offsetWidth; requestAnimationFrame(() => el.classList.add("show")); } else el.classList.add("show", "instant");
}
async function morphToGraph(st, animate = true) {
  const box = $("finale-car"), svg = $("finale-car-svg"), host = $("finale-chart"), status = $("finale-status");
  const chart = buildChart(host, st);
  box.hidden = false;
  box.classList.add("graphing");
  svg.classList.add("ghost"); // 1. the car turns see-through
  if (animate) await sleep(800);
  host.classList.add("show"); // 2. it flattens into the road line while the graph rises out of it
  svg.classList.add("fading");
  $("finale-label").textContent = animate ? $("finale-label").textContent : $("finale-label").textContent;
  if (!animate) { chart.setX(chart.target, st.pct); setStanding(status, st); showBigPct(st, false); return; }
  status.textContent = "📊 Where did you rank?";
  await sleep(1400); // let the morph finish
  sfx.whoosh(2);
  await slideLine(chart, st.pct, 2000);
  sfx.ding();
  host.classList.add("done");
  setStanding(status, st);
  showBigPct(st, true);
  await sleep(1400);
}

async function playFinale(fresh, dmg) {
  const t = total(), bill = today.bill || { owed: 0, paid: 0, hits: 0 };
  // Everything that adds to today's total, in the order it is applied.
  const steps = [];
  if (today.bonus) steps.push({ text: `🔥 Streak bonus +${(today.reward && today.reward.pct) || 0}%: +${money(today.bonus)}`, add: today.bonus });
  if (today.carBonus) steps.push({ text: `🚗 ${today.carName} +${today.carPct.toLocaleString("en-US")}%: +${money(today.carBonus)}`, add: today.carBonus });
  if (today.planetBonus) steps.push({ text: `🪐 ${planetInfo(state.planet).name} +${today.planetPct}%: +${money(today.planetBonus)}`, add: today.planetBonus });
  if (today.perfectCounted) steps.push({ text: `🏆 Perfect game! ${state.wallet.perfect}/${PRESTIGE_GAMES} toward the next planet`, add: 0 });
  const win = t + steps.reduce((n, x) => n + x.add, 0);
  const pills = $("finale-pills");
  pills.replaceChildren();
  const addPill = (st, show) => { const el = document.createElement("div"); el.className = "finale-line" + (show ? " in" : ""); el.textContent = st.text; pills.append(el); return el; };
  const amt = $("total"), carBox = $("finale-car"), status = $("finale-status"), fx = $("finale-fx");
  const costEl = $("finale-cost"), after = $("results"); // while "pending", the parts after the score (round by round, actions...) stay hidden
  $("finale-sub").textContent = `of ${money(MAX_DAY)} possible`;
  const net = win - bill.paid;
  const car = carById(state.wallet.car);
  const showCar = (damage) => { $("finale-car-svg").innerHTML = carSideSVG(car, { damage, farmer: true }); };
  const costText = `🔧 Repairs: −${money(bill.paid)}${bill.each && bill.hits > 1 ? ` (${bill.hits} × ${money(bill.each)})` : ""}`;
  const debtEl = $("finale-debt");
  const showDebt = () => { // repairs can push your cash below zero: say so plainly
    const debt = balance() < 0;
    debtEl.hidden = !debt;
    if (debt) {
      const left = debtDaysLeft(), rusty = !state.wallet.owned.some((id) => id !== "rusty");
      debtEl.textContent = `💸 You're ${money(-balance())} in debt. Your next winnings pay it off first.${rusty ? "" : ` ${left} day${left === 1 ? "" : "s"} left before your car is taken.`}`;
      debtEl.classList.add("in");
    }
  };

  // Not a fresh finish (reload), or reduced motion: just show where things ended up.
  if (!fresh || reduceMotion()) {
    amt.textContent = money(t); // the headline is today's score (your answers); the bonuses, repairs and wallet are in the card below
    amt.classList.remove("neg");
    $("finale-label").textContent = "Your score today";
    steps.forEach((st) => addPill(st, true));
    costEl.hidden = !bill.paid; costEl.textContent = costText;
    showDebt();
    carBox.hidden = !bill.owed;
    if (bill.owed) { showCar(0); $("finale-car-svg").classList.add("in"); status.textContent = "✨ Repaired and good as new"; }
    after.classList.remove("pending");
    holdWallet = null; renderWallet(); scene.setDamage(0);
    finaleOn = false; syncHeaderButtons();
    loadStanding().then((st) => { if (st) morphToGraph(st, false); });
    return;
  }

  const standingPromise = loadStanding();
  finaleOn = true; syncHeaderButtons();
  after.classList.remove("pending"); // the rest of the end screen is there from the start; only the score card animates
  amt.textContent = "$0";
  $("finale-label").textContent = "Your score today";
  costEl.hidden = true; debtEl.hidden = true; carBox.hidden = true;
  // 1. the winnings
  $("finale").classList.add("flash");
  await countTo(amt, 0, t, 1500);
  amt.classList.add("pop");
  if (t > 0) { burst(fx, ["🟩", "✨", "💰", "🎉", "🟨"], 26, 150); sfx.tada(); }
  await sleep(500);
  // 2. each bonus in turn: streak, car multiplier, planet
  let running = t;
  for (const st of steps) {
    const el = addPill(st, false);
    void el.offsetWidth; el.classList.add("in");
    await sleep(500);
    if (st.add) { sfx.cash(); running += st.add; burst(fx, ["💰", "✨"], 8, 100); await sleep(900); } // the bonus is listed here; the headline stays your score
    else { sfx.ding(); burst(fx, ["🏆", "✨", "⭐"], 14, 120); await sleep(700); }
  }
  // 3. the car and its damage
  carBox.hidden = false;
  showCar(Math.min(7, dmg));
  $("finale-car-svg").classList.add("in");
  status.textContent = dmg ? `💥 Your car took ${dmg} hit${dmg > 1 ? "s" : ""}` : "✨ Not a scratch on it";
  scene.setDamage(dmg);
  await sleep(dmg ? 1700 : 1100);
  // 4. automatic repair, then the bill comes out of the total
  if (dmg) {
    status.textContent = "🔧 Fixing up…";
    await repairScuffle(carBox, Math.min(7, dmg), $("finale-car-svg"), () => { showCar(0); scene.setDamage(0); });
    status.textContent = "✨ Good as new";
    sfx.ding();
    burst(fx, ["✨", "⭐"], 14, 110);
    await sleep(600);
    sfx.cash();
    costEl.hidden = false; costEl.textContent = costText; costEl.classList.add("in");
    await sleep(1200);
    showDebt();
    if (!debtEl.hidden) await sleep(900);
  }
  // 5. the car morphs into a see-through graph of today's scores, and a line slides to where you ranked
  const st = await Promise.race([standingPromise, sleep(4500).then(() => null)]);
  if (st) await morphToGraph(st);
  holdWallet = null; renderWallet();
  after.classList.remove("pending");
  finaleOn = false; syncHeaderButtons();
  maybeWarnAboutDebt(); // the first time your cash goes below zero
}

// ---------- results ----------
const total = () => earnedIn(today);
const emojiOf = (a) => (a.pts > 0 ? levelById(a.level).emoji : "💥");

// What today added to your cash after the streak, car and planet bonuses and the repair bill.
const dayNet = () => total() + (today.bonus || 0) + (today.carBonus || 0) + (today.planetBonus || 0) - ((today.bill && today.bill.paid) || 0);
function renderDayWallet() {
  const box = $("day-wallet");
  if (!box) return;
  const net = dayNet(), before = today.walletStart, now = balance(); // before: recorded when today's first question started (undefined for a game played before that was recorded)
  const signed = (n) => `${n < 0 ? "−" : "+"}${money(Math.abs(n))}`;
  box.replaceChildren();
  const t1 = document.createElement("div"); t1.className = "sum-title"; t1.textContent = "Added to your wallet today";
  const t2 = document.createElement("div"); t2.className = "sum-total" + (net < 0 ? " neg" : ""); t2.textContent = signed(net);
  const t3 = document.createElement("div"); t3.className = "sum-sub"; t3.textContent = "after bonuses and repairs";
  const t4 = document.createElement("div"); t4.className = "sum-math";
  const have = document.createElement("b"); have.textContent = `You now have ${money(now)}`;
  if (now < 0) have.classList.add("neg");
  if (before !== undefined) {
    const had = document.createElement("span"); had.textContent = `You had ${money(before)}`;
    const arrow = document.createElement("span"); arrow.textContent = "→"; arrow.setAttribute("aria-hidden", "true");
    t4.append(had, arrow, have);
  } else t4.append(have); // a game played before the starting cash was recorded: don't guess it
  const buy = document.createElement("button"); buy.type = "button"; buy.className = "btn primary sum-buy"; buy.textContent = "Buy a new car now";
  buy.addEventListener("click", openShop);
  box.append(t1, t2, t3, t4, buy);
}

function renderResults(fresh = false, dmg = 0) {
  show("results");
  const t = total();
  scene.setPhase(7);
  $("res-day").textContent = `John Doedle #${gameNo}${state.planet > 1 ? ` · 🪐 ${planetInfo(state.planet).name}` : ""}`;
  $("verdict").textContent = ROASTS[day] || POOL[dayIndex(day) % POOL.length]; // a new line about how average you are, every day
  const list = $("breakdown");
  list.replaceChildren();
  today.answers.forEach((a, i) => {
    const lvl = levelById(a.level);
    const question = todaysQs[i];
    const li = document.createElement("li");
    li.className = `lvl-row lvl-row-${lvl.id}`;
    const num = document.createElement("span");
    num.className = "row-num";
    num.textContent = String(i + 1);
    const main = document.createElement("div");
    main.className = "row-main";
    const q = document.createElement("div");
    q.className = "row-q";
    q.textContent = question.prompt; // the plain English question (the fancy wording is only shown while playing)
    const you = document.createElement("div");
    you.className = "row-you";
    you.textContent = a.raw ? `You said: ${a.raw}` : "No answer";
    const coded = document.createElement("details"); // the fancy wording the player actually saw, tucked away under the plain question
    coded.className = "row-coded";
    const cs = document.createElement("summary"); cs.textContent = "Show coded question";
    const ct = document.createElement("p"); ct.textContent = shownText(question);
    coded.append(cs, ct);
    main.append(q, coded, you);
    const p = document.createElement("span");
    p.className = `row-pts lvl-${lvl.id}`;
    p.textContent = a.pts > 0 ? `${lvl.emoji} ${lvl.name} ${fmt(a.pts)}` : `💥 Pothole $0`;
    li.append(num, main, p);
    // The fixed ranking for this question, one level at a time: pick John Doe, Average Joe, Neighbor, Stranger or Alien.
    const det = document.createElement("details");
    det.className = "row-best";
    const sum = document.createElement("summary");
    sum.textContent = "See the answers by level";
    const tabs = document.createElement("div");
    tabs.className = "best-tabs";
    tabs.setAttribute("role", "tablist");
    const chips = document.createElement("ol");
    chips.className = "best-list";
    const note = document.createElement("p");
    note.className = "best-note";
    const all = question.answers.map(([label], i) => ({ label, rank: i + 1, level: levelForRank(i + 1) }));
    const yours = a.label ? normalize(a.label) : null;
    const showLevel = (id) => {
      tabs.querySelectorAll(".best-tab").forEach((t) => t.setAttribute("aria-selected", String(t.dataset.level === id)));
      chips.replaceChildren();
      for (const r of all.filter((x) => x.level.id === id)) {
        const c = document.createElement("li");
        c.className = `best-chip lvl-${id}`;
        const n = document.createElement("b"); n.textContent = `#${r.rank}`;
        c.append(n, ` ${r.label}`);
        if (yours && normalize(r.label) === yours) c.classList.add("yours");
        chips.append(c);
      }
      const L = levelById(id);
      note.textContent = id === "alien"
        ? `${L.name} (${money(L.pts)}): the rest of the answers on the list.`
        : `${L.name} (${money(L.pts)}): ${L.note}.`;
    };
    for (const L of LEVELS) {
      const t = document.createElement("button");
      t.type = "button";
      t.className = `best-tab lvl-${L.id}`;
      t.dataset.level = L.id;
      t.setAttribute("role", "tab");
      const lab = document.createElement("span");
      lab.textContent = `${L.emoji} ${L.name}`;
      t.append(lab);
      t.addEventListener("click", () => showLevel(L.id));
      tabs.append(t);
    }
    showLevel(a.pts > 0 && LEVELS.some((l) => l.id === a.level) ? a.level : "johndoe");
    det.append(sum, tabs, chips, note);
    li.append(det);
    list.append(li);
  });
  // a last tile that fills the gap after the seventh question: what today added to your wallet, and a way to spend it
  const sum = document.createElement("li");
  sum.className = "row-summary";
  sum.id = "day-wallet";
  list.append(sum);
  renderDayWallet();
  renderResultsSide();
  playFinale(fresh, dmg);
}


// The cards on the right of the end screen (below on a phone): the streak and a few lifetime numbers.
function renderResultsSide() {
  const yesterday = prevDay(day);
  const cur = state.streak.last === day || state.streak.last === yesterday ? state.streak.count : 0;
  const box = $("res-streak");
  box.replaceChildren();
  const h = document.createElement("div"); h.className = "side-title";
  h.textContent = cur ? `🔥 ${cur}-day streak` : "🔥 No streak yet";
  const t = document.createElement("p"); t.className = "side-text";
  const next = cur + 1;
  t.textContent = next >= 2
    ? `Come back tomorrow: your day starts with +${streakPct(next)}% on that day's earnings and a mystery box.`
    : "Play two days in a row to start a streak: a cash bonus and a mystery box every day.";
  if (cur && state.streak.froze) t.textContent += " 🧊 Your one streak freeze is used up on this streak.";
  box.append(h, t);
  const st = computeStats();
  // personal leaderboard: today's score against every earlier finished day in this browser
  const bbox = $("res-board");
  bbox.replaceChildren();
  const plays = st.games.map((x) => ({ day: x.day, total: x.total }));
  if (!plays.some((x) => x.day === day)) plays.push({ day, total: total() }); // today, in case it is not counted yet
  const ranked = [...plays].sort((x, y) => y.total - x.total || y.day.localeCompare(x.day));
  const mineAt = ranked.findIndex((x) => x.day === day);
  const rank = 1 + ranked.filter((x) => x.total > total()).length; // ties share a rank
  const head = document.createElement("div"); head.className = "board-head";
  const bt = document.createElement("div"); bt.className = "side-title"; bt.textContent = "🏆 Your leaderboard";
  const big = document.createElement("div"); big.className = "board-big"; big.textContent = `#${rank}`;
  const sub = document.createElement("p"); sub.className = "side-text";
  sub.textContent = plays.length === 1
    ? "This is your first play: today's score sets the bar to beat."
    : rank === 1 ? `A new personal best! Today ranks #1 of ${plays.length} plays.` : `Today ranks #${rank} of ${plays.length} plays.`;
  head.append(bt, big, sub);
  const board = document.createElement("ol"); board.className = "board";
  const best = Math.max(1, ranked[0].total);
  const niceDay = (d) => d === day ? "Today" : new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const addRow = (x) => {
    const li = document.createElement("li");
    li.className = "board-row" + (x.day === day ? " me" : "");
    const n = document.createElement("span"); n.className = "board-rank"; n.textContent = `#${1 + ranked.filter((y) => y.total > x.total).length}`;
    const d = document.createElement("span"); d.className = "board-day"; d.textContent = niceDay(x.day);
    const bar = document.createElement("span"); bar.className = "board-bar"; const fill = document.createElement("i"); fill.style.width = `${Math.max(3, Math.round((100 * x.total) / best))}%`; bar.append(fill);
    const s = document.createElement("b"); s.className = "board-score"; s.textContent = money(x.total);
    li.append(n, d, bar, s); board.append(li);
  };
  const SHOW = 5;
  if (mineAt < SHOW) ranked.slice(0, SHOW).forEach(addRow);
  else { ranked.slice(0, SHOW - 1).forEach(addRow); const gap = document.createElement("li"); gap.className = "board-gap"; gap.textContent = "···"; board.append(gap); addRow(ranked[mineAt]); }
  bbox.append(head, board);

  const sbox = $("res-stats");
  sbox.replaceChildren();
  const sh = document.createElement("div"); sh.className = "side-title"; sh.textContent = "📊 Your stats";
  const grid = document.createElement("div"); grid.className = "stat-tiles";
  for (const [label, value] of [["Games", st.played], ["Average", money(st.average)], ["Best", money(st.best)], ["Streak", String(cur)]]) {
    const tile = document.createElement("div"); tile.className = "stat-tile";
    const v = document.createElement("b"); v.textContent = value;
    const l = document.createElement("span"); l.textContent = label;
    tile.append(v, l); grid.append(tile);
  }
  const more = document.createElement("button"); more.type = "button"; more.className = "btn side-more"; more.textContent = "See all stats";
  more.addEventListener("click", () => { renderStats(); openDialog($("stats-dialog")); });
  sbox.append(sh, grid, more);
}

// Messaging apps remember a link's preview picture for a long time. Bump this number whenever the preview image changes
// so shared links look new to them and fetch the current picture.
const SHARE_V = 4;
const shareText = () =>
  `John Doedle #${gameNo} ${money(total())} of ${money(MAX_DAY)}\n${today.answers.map(emojiOf).join("")}\n${location.origin}${location.pathname}?v=${SHARE_V}`;

async function copyShare() {
  const text = shareText();
  try {
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      await navigator.share({ text });
      return;
    }
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.append(ta);
    ta.select();
    try { document.execCommand("copy"); } catch {}
    ta.remove();
  }
  $("copied").hidden = false;
  setTimeout(() => ($("copied").hidden = true), 2000);
}

function countdown() {
  if (ymdET() !== day) return location.reload(); // midnight Eastern passed: a new game is out
  const left = secondsToMidnightET();
  const p = (n) => String(n).padStart(2, "0");
  $("countdown").textContent = `${p(Math.floor(left / 3600))}:${p(Math.floor((left % 3600) / 60))}:${p(left % 60)}`;
}

// ---------- dialogs: how to play, stats, shop ----------
function openDialog(d) { if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", ""); }
// The how-to-play dialog only opens from the "?" button; the start screen already explains the game.
function openHelp() { openDialog($("help-dialog")); }
// Don't let the stats/help/shop buttons be used to stall the clock during a timed question.
function syncHeaderButtons() {
  const timing = !views.play.hidden && !locked && $("feedback").hidden;
  $("help-btn").disabled = $("stats-btn").disabled = $("wallet-btn").disabled = timing || finaleOn;
}
$("help-btn").addEventListener("click", () => openHelp());

function computeStats() {
  const games = Object.entries(state.days)
    .filter(([, d]) => d.done && d.answers.length)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([d, v]) => ({ day: d, total: earnedIn(v), answers: v.answers, crashes: v.crashes || 0 }));
  const scores = games.map((g) => g.total);
  const byLevel = Object.fromEntries([...LEVELS, NOTHING].map((l) => [l.id, 0]));
  let answered = 0;
  for (const g of games) for (const a of g.answers) { byLevel[a.level] = (byLevel[a.level] || 0) + 1; answered++; }
  return {
    games,
    played: games.length,
    average: scores.length ? Math.round(scores.reduce((n, s) => n + s, 0) / scores.length) : 0,
    best: scores.length ? Math.max(...scores) : 0,
    crashes: games.reduce((n, g) => n + g.crashes, 0),
    byLevel,
    answered,
  };
}

function renderStats() {
  const st = computeStats();
  const box = $("stats-content");
  box.replaceChildren();
  if (!st.played) {
    const p = document.createElement("p");
    p.className = "stats-empty";
    p.textContent = "No finished games yet. Play today's questions to start earning.";
    box.append(p);
    return;
  }
  const yesterday = prevDay(day);
  const cur = state.streak.last === day || state.streak.last === yesterday ? state.streak.count : 0;
  const tiles = [["Games", st.played], ["Average", money(st.average)], ["Best", money(st.best)], ["Streak", `${cur} (best ${Math.max(state.streak.best, cur)})`]];
  const grid = document.createElement("div");
  grid.className = "stat-tiles";
  for (const [label, value] of tiles) {
    const t = document.createElement("div");
    t.className = "stat-tile";
    const v = document.createElement("b"); v.textContent = value;
    const l = document.createElement("span"); l.textContent = label;
    t.append(v, l);
    grid.append(t);
  }
  box.append(grid);
  const sum = document.createElement("p");
  sum.className = "modal-note";
  sum.textContent = `Earned ${money(lifetimeEarned())} in total · ${st.crashes} crash${st.crashes === 1 ? "" : "es"} · wallet ${money(balance())}`;
  box.append(sum);

  // last 14 games as bars (full height = a perfect day)
  const recent = st.games.slice(-14);
  const h = document.createElement("h3"); h.textContent = `Last ${recent.length} game${recent.length > 1 ? "s" : ""}`; box.append(h);
  const chart = document.createElement("div");
  chart.className = "stat-bars";
  chart.setAttribute("role", "img");
  chart.setAttribute("aria-label", `Earnings of your last ${recent.length} games: ${recent.map((g) => "$" + g.total).join(", ")}`);
  for (const g of recent) {
    const col = document.createElement("div"); col.className = "stat-bar";
    const bar = document.createElement("i"); bar.style.height = `${Math.max(3, Math.round((Math.max(0, g.total) / MAX_DAY) * 100))}%`;
    bar.title = `${g.day}: ${money(g.total)}`;
    const val = document.createElement("small"); val.textContent = g.total;
    col.append(bar, val);
    chart.append(col);
  }
  box.append(chart);

  const h2 = document.createElement("h3"); h2.textContent = "Your answers"; box.append(h2);
  const dist = document.createElement("ul"); dist.className = "stat-dist";
  for (const l of [...LEVELS, NOTHING]) {
    const n = st.byLevel[l.id] || 0;
    const li = document.createElement("li");
    const name = document.createElement("span"); name.textContent = `${l.emoji} ${l.name}`; name.className = `lvl-${l.id}`;
    const track = document.createElement("div"); track.className = "stat-track";
    const fill = document.createElement("i"); fill.style.width = `${st.answered ? Math.round((n / st.answered) * 100) : 0}%`; fill.className = `bg-${l.id}`;
    track.append(fill);
    const count = document.createElement("em"); count.textContent = n;
    li.append(name, track, count);
    dist.append(li);
  }
  box.append(dist);
}
$("stats-btn").addEventListener("click", () => { renderStats(); openDialog($("stats-dialog")); });

// ---------- puzzle pieces and mystery boxes ----------
const levelName = (id) => levelById(id).name;
const levelTag = (id) => `${levelById(id).emoji} ${levelName(id)}`;
const aOrAn = (word) => (/^[aeiou]/i.test(word) ? "an" : "a"); // "a John Doe piece", "an Average Joe piece", "an Alien piece"
// A box holds one piece of a random level. The pricier a level's cars, the rarer its pieces (PIECE_ODDS, in percent).
function rollPieceLevel() {
  const total = LEVEL_ORDER.reduce((n, l) => n + PIECE_ODDS[l], 0);
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  let r = (buf[0] / 4294967296) * total;
  for (const l of LEVEL_ORDER) { if ((r -= PIECE_ODDS[l]) < 0) return l; }
  return "alien";
}
function openBox() {
  if (!state.wallet.boxes) return null;
  const lvl = rollPieceLevel();
  state.wallet.boxes--;
  state.wallet.pieces[lvl]++;
  save();
  refreshShopUi();
  return lvl;
}
function usePiece(car) {
  const w = state.wallet;
  if (w.owned.includes(car.id) || !w.pieces[car.level]) return;
  w.pieces[car.level]--;
  w.progress[car.id] = (w.progress[car.id] || 0) + 1;
  let msg = `Piece added to the ${car.name}: ${w.progress[car.id]} of ${car.pieces}.`;
  if (w.progress[car.id] >= car.pieces) {
    w.owned.push(car.id);
    w.car = car.id;
    scene.setCar(car.id);
    msg = `Puzzle complete! The ${car.name} is yours, no cash needed.`;
  }
  save();
  refreshShopUi(msg);
}

// ---------- daily streak reward ----------
// Finish yesterday's game (so you are on a 2+ day run) and today starts with a cash bonus plus a mystery box.
const streakPct = (n) => n * 5; // 2 days: +10%, then +5% more every day, no cap (Dec 2026: the old +50% cap made the later cars take years)
function grantDailyReward() {
  if (today.reward || today.done) return;
  const yesterday = prevDay(day);
  const n = state.streak.last === yesterday ? state.streak.count + 1 : 0; // today would be day n of the run
  if (n < 2) return; // a one-day streak doesn't count
  today.reward = { streak: n, pct: streakPct(n), boxId: 1 };
  state.wallet.boxes++;
  save();
}
function renderReward(result = "") {
  const r = today.reward, box = $("reward");
  box.hidden = !r || today.answers.length > 0;
  if (box.hidden) return;
  $("reward-title").textContent = `🔥 ${r.streak}-day streak!`;
  $("reward-pct").textContent = `+${r.pct}%`;
  const left = state.wallet.boxes;
  $("reward-open").hidden = !left;
  $("reward-box-note").textContent = left ? `${left > 1 ? left + " boxes" : "1 box"} to open: each holds a random puzzle piece` : "opened";
  $("reward-result").textContent = result;
}
$("reward-open").addEventListener("click", () => {
  const lvl = openBox();
  if (lvl) renderReward(`You found ${aOrAn(levelName(lvl))} ${levelTag(lvl)} puzzle piece! Put it toward any ${levelName(lvl)} car in the shop.`);
});

// ---------- the shop ----------
// Cars are grouped under the answer levels: cheap starters are Aliens, the pricey ones are John Does.
let shopMsg = "";
function refreshShopUi(message) {
  if (message !== undefined) shopMsg = message;
  renderWallet();
  renderShopCta();
  if ($("shop-dialog").open) renderShop(shopMsg);
  renderReward();
}
function renderShop(message = "") {
  shopMsg = message;
  const w = state.wallet;
  $("shop-balance").textContent = money(balance());
  $("shop-msg").textContent = message;
  const bar = $("shop-pieces");
  bar.replaceChildren();
  const pl = document.createElement("p");
  pl.className = "shop-planet";
  pl.textContent = `🪐 ${planetInfo(state.planet).name}${state.planet > 1 ? `: +${planetPct(state.planet)}% on all winnings` : ": the first planet. Each new planet adds +25% to all winnings."}`;
  bar.append(pl);
  const chips = document.createElement("div");
  chips.className = "piece-chips";
  for (const l of LEVEL_ORDER) {
    const c = document.createElement("span");
    c.className = `piece-chip lvl-${l}`;
    c.title = `${w.pieces[l]} loose ${levelName(l)} puzzle piece${w.pieces[l] === 1 ? "" : "s"}. A mystery box gives one ${levelName(l)} piece ${PIECE_ODDS[l]}% of the time.`;
    c.textContent = `🧩 ${levelById(l).emoji} ${w.pieces[l]}`;
    chips.append(c);
  }
  bar.append(chips);
  const box = document.createElement("div");
  box.className = "box-row";
  const label = document.createElement("span");
  label.textContent = w.boxes ? `🎁 ${w.boxes} mystery box${w.boxes > 1 ? "es" : ""} waiting` : "🎁 No mystery boxes. Play 2 days in a row to earn one every day.";
  box.append(label);
  if (w.boxes) {
    const ob = document.createElement("button");
    ob.type = "button"; ob.className = "btn primary shop-btn"; ob.textContent = "Open a box";
    ob.addEventListener("click", () => { const l = openBox(); if (l) refreshShopUi(`Mystery box: ${aOrAn(levelName(l))} ${levelTag(l)} puzzle piece! Put it toward any ${levelName(l)} car below.`); });
    box.append(ob);
  }
  bar.append(box);

  const list = $("shop-list");
  list.replaceChildren();
  for (const lvl of [...LEVEL_ORDER].reverse()) { // cheapest level (Alien) at the top, the priciest (John Doe) at the bottom
    const L = levelById(lvl);
    const sec = document.createElement("section");
    sec.className = "shop-sec";
    const h = document.createElement("h3");
    h.className = `shop-sec-h lvl-${lvl}`;
    h.textContent = `${L.emoji} ${L.name}`;
    const sub = document.createElement("small");
    sub.textContent = ` ${w.pieces[lvl]} loose piece${w.pieces[lvl] === 1 ? "" : "s"}`;
    h.append(sub);
    const ul = document.createElement("ul");
    ul.className = "shop-list";
    for (const car of carsOfLevel(lvl)) ul.append(carRow(car));
    sec.append(h, ul);
    list.append(sec);
  }
}
function carRow(car) {
  const w = state.wallet;
  const owned = w.owned.includes(car.id);
  const equipped = w.car === car.id;
  const li = document.createElement("li");
  li.className = "shop-item" + (equipped ? " equipped" : "") + (owned ? "" : " locked");
  const pic = document.createElement("div");
  pic.className = "shop-pic";
  pic.innerHTML = carSVG(car).replace('width="200" height="128"', 'width="100%"');
  const info = document.createElement("div");
  info.className = "shop-info";
  const name = document.createElement("div"); name.className = "shop-name"; name.textContent = car.name;
  const blurb = document.createElement("div"); blurb.className = "shop-blurb"; blurb.textContent = car.blurb;
  const price = document.createElement("div"); price.className = "shop-price"; price.textContent = car.price ? money(car.price) : "Free";
  const rep = document.createElement("div");
  rep.className = "shop-repair";
  rep.textContent = `🔧 Repair: ${money(car.repair)} per pothole`;
  const mult = document.createElement("div");
  mult.className = "shop-mult";
  mult.textContent = car.mult ? `💰 +${car.mult.toLocaleString("en-US")}% on your winnings` : "No winnings bonus";
  info.append(name, blurb, price, mult, rep);
  if (car.id === "monster") {
    const done = w.perfect || 0;
    const pr = document.createElement("div");
    pr.className = "prestige" + (owned ? "" : " locked");
    const lab = document.createElement("div");
    lab.className = "prestige-label";
    lab.textContent = owned ? `🪐 Perfect games: ${done}/${PRESTIGE_GAMES}` : `🔒 Perfect games: 0/${PRESTIGE_GAMES} (own the Monster Tractor to start)`;
    const track = document.createElement("div");
    track.className = "prestige-track";
    const fill = document.createElement("i");
    fill.style.width = `${owned ? (done / PRESTIGE_GAMES) * 100 : 0}%`;
    track.append(fill);
    const how = document.createElement("small");
    how.textContent = "A perfect game is 7 out of 7 John Doe answers. Finish 10 perfect games to unlock the planet reset.";
    pr.append(lab, track, how);
    info.append(pr);
  }
  if (!owned) {
    const got = w.progress[car.id] || 0;
    const pz = document.createElement("div");
    pz.className = "shop-puzzle";
    pz.setAttribute("aria-label", `${got} of ${car.pieces} puzzle pieces`);
    pz.textContent = `${"🧩".repeat(got)}${"▫️".repeat(car.pieces - got)} ${got}/${car.pieces}`;
    info.append(pz);
  }
  const acts = document.createElement("div");
  acts.className = "shop-actions";
  const mk = (text, cls, fn, disabled = false) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "btn shop-btn " + cls; b.textContent = text; b.disabled = disabled;
    if (fn) b.addEventListener("click", fn);
    acts.append(b);
  };
  if (car.id === "monster" && owned && (w.perfect || 0) >= PRESTIGE_GAMES) mk(`🪐 Reset to ${planetInfo((state.planet || 1) + 1).name}`, "primary", resetToNextPlanet);
  if (equipped) mk("Equipped", "", null, true);
  else if (owned) mk("Equip", "", () => equip(car));
  else {
    if (balance() >= car.price) mk(`Buy ${money(car.price)}`, "primary", () => buy(car));
    else mk(`Need ${money(car.price - balance())}`, "", null, true);
    const have = w.pieces[car.level];
    mk(have ? `Use ${aOrAn(levelName(car.level))} ${levelName(car.level)} piece` : `No ${levelName(car.level)} pieces`, have ? `piece pc-${car.level}` : "", have ? () => usePiece(car) : null, !have);
  }
  li.append(pic, info, acts);
  return li;
}
// Prestige: wipe everything except the planet number and start over, one planet further out.
function resetToNextPlanet() {
  if ((state.wallet.perfect || 0) < PRESTIGE_GAMES) return;
  const next = (state.planet || 1) + 1;
  const info = planetInfo(next);
  const ok = window.confirm(`Reset to ${info.name}?\n\nYou go back to day 1 with no money and only the starter car. The only thing you keep is your planet number. Every planet you reach adds +${PLANET_BONUS}% to all your winnings, for good.`);
  if (!ok) return;
  state.days = {};
  state.streak = { count: 0, best: 0, last: null };
  state.wallet = newWallet();
  state.planet = next;
  save();
  location.href = location.pathname;
}
function applyPlanet() {
  $("scene").style.filter = planetInfo(state.planet).filter || "";
}
function equip(car) {
  state.wallet.car = car.id;
  save();
  scene.setCar(car.id);
  refreshShopUi(`${car.name} is now your ride.`);
}
function buy(car) {
  if (state.wallet.owned.includes(car.id) || balance() < car.price) return;
  state.wallet.spent += car.price;
  state.wallet.owned.push(car.id);
  state.wallet.car = car.id;
  save();
  scene.setCar(car.id);
  refreshShopUi(`Bought the ${car.name} for ${money(car.price)}. Nice ride!`);
}
// Big, obvious "go to the shop" buttons on the start and results screens, with a hint about what you can do there.
function renderShopCta() {
  const w = state.wallet, bal = balance();
  const next = CARS.filter((c) => !w.owned.includes(c.id)).sort((a, b) => a.price - b.price)[0];
  const canBuy = next && bal >= next.price;
  const bits = [];
  if (w.boxes) bits.push(`🎁 ${w.boxes} mystery box${w.boxes > 1 ? "es" : ""} to open`);
  if (canBuy) bits.push(`You can afford the ${next.name}!`);
  else if (next) bits.push(`Next car: ${next.name} (${money(next.price)})`);
  const resetReady = w.owned.includes("monster") && (w.perfect || 0) >= PRESTIGE_GAMES;
  if (resetReady) bits.unshift("🪐 Planet reset ready!");
  const hot = canBuy || resetReady || w.boxes > 0 || LEVEL_ORDER.some((l) => w.pieces[l] > 0);
  document.querySelectorAll("[data-shop-cta]").forEach((b) => {
    b.classList.toggle("hot", hot);
    b.querySelector(".shop-cta-s").textContent = `You have ${money(bal)}. ${bits.join(" · ")}`;
  });
  $("shop-dot").hidden = !hot;
}
// Every dialog gets an X in a sticky corner (reachable however far you've scrolled), and a click outside closes it.
document.querySelectorAll("dialog.modal").forEach((d) => {
  const x = document.createElement("button");
  x.type = "button"; x.className = "modal-x"; x.textContent = "×"; x.setAttribute("aria-label", "Close");
  x.addEventListener("click", () => d.close());
  d.querySelector(".modal-body").prepend(x);
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
});
function openShop() { renderShop(); openDialog($("shop-dialog")); }
$("wallet-btn").addEventListener("click", openShop);
document.querySelectorAll("[data-shop-cta]").forEach((b) => b.addEventListener("click", openShop));

// ---------- wire up ----------
$("answer").addEventListener("keydown", (e) => { if (e.key === "Enter" && e.repeat && !$("answer").value.trim()) e.preventDefault(); }); // a held Enter never submits an empty bar
$("answer-form").addEventListener("submit", (e) => {
  e.preventDefault();
  // The Enter that pressed "Next question" can reach the fresh, empty answer bar as a submit and shake it: ignore an empty submit right after a question appears.
  if (!$("answer").value.trim() && performance.now() - shownAt < 700) return;
  if (acceptGhost()) return;
  trySubmit();
});
$("answer").addEventListener("click", acceptGhost);
$("answer").addEventListener("input", () => {
  setGhost(null);
  $("answer-hint").hidden = true;
  $("answer").removeAttribute("aria-invalid");
});
$("next").addEventListener("click", showCard);
const repairDue = () => (state.wallet.hits || 0) * repairCost();
// Old unrepaired damage from before repairs became automatic: paid in full when the next game starts (cash can go negative).
function repairCar() {
  const owed = repairDue();
  const paid = owed;
  state.wallet.spent += paid;
  state.wallet.hits = 0;
  if (today.done && owed) today.bill = { owed, paid, hits: 0 };
  save();
  renderWallet();
  syncRepair();
}
function syncRepair() {
  // Only an old unrepaired car (from before repairs became automatic) still needs fixing at the start of a game.
  const hits = state.wallet.hits || 0;
  $("repair-tag").hidden = !hits;
  $("start").textContent = hits ? `Repair car (${money(repairDue())}) and start` : "Start today's game";
  scene.setDamage(hits);
}
$("start").addEventListener("click", () => {
  if (state.wallet.hits) repairCar();
  showCard();
});
$("share").addEventListener("click", copyShare);
const syncMute = () => { $("mute-btn").textContent = muted ? "🔇" : "🔊"; $("mute-btn").setAttribute("aria-pressed", String(muted)); };
$("mute-btn").addEventListener("click", () => { muted = !muted; try { localStorage.setItem("jd:mute", muted ? "1" : "0"); } catch {} syncMute(); ensureAudio(); });
syncMute();

$("htp-secs").textContent = String(SECONDS);

// ---------- debt and collateral ----------
// Going below $0 starts a one-week clock. If you are still below $0 when it runs out, your MOST VALUABLE car is taken as
// collateral (never the starter car, and it doesn't matter which car you are driving): your balance goes back to exactly $0.
const DEBT_DAYS = 7;
const daysBetween = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 86400000);
const debtDaysLeft = () => (state.debtSince ? Math.max(0, DEBT_DAYS - daysBetween(state.debtSince, day)) : DEBT_DAYS);
function showDebtDialog(face, title, body) {
  $("debt-face").textContent = face; $("debt-title").textContent = title; $("debt-body").textContent = body;
  openDialog($("debt-dialog"));
}
// Starts or clears the clock, and takes the car when the week is up. Returns { sold, back } if a car was taken.
function syncDebt() {
  if (balance() >= 0) { if (state.debtSince) { delete state.debtSince; save(); } return null; }
  if (!state.debtSince) { state.debtSince = day; save(); return null; }
  if (daysBetween(state.debtSince, day) < DEBT_DAYS) return null;
  const w = state.wallet;
  const car = w.owned.map(carById).filter((c) => c.id !== "rusty").sort((a, b) => b.price - a.price)[0]; // the starter car can't be taken
  if (!car) return null;
  w.owned = w.owned.filter((id) => id !== car.id);
  const wasDriving = w.car === car.id;
  const back = wasDriving ? w.owned.map(carById).sort((a, b) => b.price - a.price)[0] || carById("rusty") : carById(w.car);
  w.car = back.id;
  w.spent = lifetimeEarned(); // balance back to exactly $0
  delete state.debtSince;
  save();
  return { sold: car, back, wasDriving };
}
function maybeWarnAboutDebt() { // the very first time cash goes negative
  if (balance() >= 0 || state.debtWarned) return;
  state.debtWarned = true; save();
  const due = new Date(Date.parse(day + "T12:00:00Z") + DEBT_DAYS * 86400000).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
  const hasCollateral = state.wallet.owned.some((id) => id !== "rusty");
  const note = hasCollateral ? " It will be your most valuable car, and it doesn't matter which one you're driving." : " Your starter car can't be taken.";
  showDebtDialog("💸", "You owe money", `If you don't pay it off in the next week, your car will be taken as collateral.${note} Get your cash back above $0 by ${due}.`);
}

// ---------- streak freeze ----------
// Miss exactly ONE day of a real streak (2+ days) and you may trade in ALL your loose puzzle pieces to keep it. Once per streak:
// after a freeze, the streak has to end and restart before another freeze is available. Pieces already put into a car stay put.
const loosePieces = () => LEVEL_ORDER.reduce((n, l) => n + (state.wallet.pieces[l] || 0), 0);
function missedExactlyOneDay() {
  const st = state.streak;
  return !today.done && !today.reward && today.answers.length === 0 && st.count >= 2 && st.last === prevDay(prevDay(day));
}
function applyStreakFreeze() {
  state.wallet.pieces = zeroPieces();
  state.streak.last = prevDay(day); // the missed day counts as played; the streak number stays where it was
  state.streak.froze = true;
  save();
  grantDailyReward();
  updateStreak();
  renderReward();
  renderWallet();
}
function offerStreakFreeze() {
  if (!missedExactlyOneDay() || state.streak.declinedOn === day) return;
  const st = state.streak, n = loosePieces();
  const dlg = $("freeze-dialog"), yes = $("freeze-yes"), no = $("freeze-no"), ok = $("freeze-ok");
  const can = !st.froze && n > 0;
  $("freeze-title").textContent = can ? `Save your ${st.count}-day streak?` : `Your ${st.count}-day streak ended`;
  $("freeze-body").textContent = can
    ? `You missed yesterday. Trade in all ${n} of your loose puzzle piece${n === 1 ? "" : "s"} to freeze your streak for that day and keep it going. You can only do this once per streak.`
    : st.froze
      ? "You missed yesterday, and you already used your one streak freeze on this streak, so it starts over today."
      : "You missed yesterday and have no loose puzzle pieces to trade in, so your streak starts over today. Open mystery boxes and keep a few pieces on hand to save a streak next time.";
  yes.hidden = no.hidden = !can; ok.hidden = can;
  yes.textContent = `Trade in ${n} piece${n === 1 ? "" : "s"} and keep my streak`;
  yes.onclick = () => { dlg.close(); applyStreakFreeze(); };
  no.onclick = () => { state.streak.declinedOn = day; save(); dlg.close(); };
  dlg.addEventListener("cancel", (e) => e.preventDefault()); // answer the question first
  openDialog(dlg);
}

if (resetNotice) { const n = $("reset-notice"); n.hidden = false; n.textContent = "Today's game was reset so everyone can play it again with the new features. Your cars and cash from earlier days are untouched."; }
applyPlanet();
const seized = syncDebt();
if (seized) scene.setCar(state.wallet.car);
grantDailyReward();
updateStreak();
renderWallet();
renderReward();
syncRepair();
offerStreakFreeze();
if (seized) showDebtDialog("😊", "Thank you for your donation!", `We are now equal. We took your ${seized.sold.name}, your most valuable car, to cover what you owed, and your balance is back to $0. ${seized.wasDriving ? `You're back in your ${seized.back.name}.` : `You're still driving your ${seized.back.name}.`}`);
else maybeWarnAboutDebt();
$("intro-day").textContent = `Game #${gameNo} · ${new Date(day + "T00:00:00Z").toLocaleDateString(undefined, { month: "long", day: "numeric", timeZone: "UTC" })}${state.planet > 1 ? ` · 🪐 ${planetInfo(state.planet).name}` : ""}`;
setInterval(countdown, 1000);
countdown();

running = earnedIn(today);
scene.setPhase(today.done ? 7 : Math.min(6, Math.round((today.answers.length * 6) / (PER_DAY - 1))));
if (today.done || today.answers.length >= PER_DAY) finish();
else if (today.answers.length > 0 || today.startedAt) showCard();
else show("intro");
