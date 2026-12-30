// scribble-random: fair random numbers that people can follow.
// your scribble (a number) + a surprise from the browser = how many fields to count
// MIT License, (c) 2026 Tobias Vatheuer, https://github.com/iw-TV/scribble-random

/** Whole number from 0 to n - 1 from the browser's secure generator, every value equally likely. */
export function below(n) {
  if (!Number.isInteger(n) || n < 1 || n > 2 ** 32) throw new RangeError('n must be a whole number from 1 to 4294967296');
  const box = new Uint32Array(1), limit = Math.floor(2 ** 32 / n) * n; // drop the uneven rest, or small numbers would win more often
  do crypto.getRandomValues(box); while (box[0] >= limit);
  return box[0] % n;
}

/** Turns the points of a line into a number: the longer the line, the higher. `size` is the width of the drawing area. */
export function measure(points, size = 400) {
  let length = 0, a = points[0];
  for (const p of points) {
    const d = Math.hypot(p.x - a.x, p.y - a.y) / size * 400;
    if (d >= 4) { length += d; a = p; }
  }
  return Math.max(1, Math.round(length / 30));
}

/**
 * Counts `stroke + surprise` fields around a ring of `fields` fields.
 * The surprise is one of 1 ... fields, all equally likely. So every field is equally likely, whatever the stroke is.
 */
export function count(stroke, fields, surprise = 1 + below(fields)) {
  const total = stroke + surprise;
  return { stroke, surprise, total, fields, field: (total - 1) % fields + 1 };
}

/** One scribble. Every call draws a new surprise; `last` holds the sum behind the latest result. */
export class Scribble {
  constructor(stroke, points = []) { this.stroke = stroke; this.points = points; this.last = null; }
  /** Whole number from min to max, both included. */
  int(min, max) { this.last = count(this.stroke, max - min + 1); return min + this.last.field - 1; }
  /** One entry of a list. */
  pick(list) { if (!list.length) throw new RangeError('the list is empty'); return list[this.int(0, list.length - 1)]; }
  /** Whole angle from 0 to 359. */
  degrees() { return this.int(0, 359); }
  /** Number from 0 up to, but not including, 1. Like Math.random(). */
  random() { return this.int(0, 2 ** 32 - 1) / 2 ** 32; }
}

/**
 * Lets people scribble on an element (finger, pen, mouse or a held key) and calls `done` with a Scribble.
 * Options: draw(points) while drawing, tooShort() if the line is too short, minimum (default 60, where 400 is the width).
 * Returns a function that removes all listeners.
 */
export function scribble(element, done, { draw, tooShort, minimum = 60 } = {}) {
  let id = null, points = [], held = 0;
  const at = e => { const r = element.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const length = () => points.reduce((s, p, i) => i ? s + Math.hypot(p.x - points[i - 1].x, p.y - points[i - 1].y) : 0, 0);
  const on = {
    pointerdown(e) { if (id !== null || e.button) return; id = e.pointerId; points = [at(e)]; try { element.setPointerCapture(id); } catch {} draw?.(points); },
    pointermove(e) {
      if (e.pointerId !== id) return;
      const events = e.getCoalescedEvents?.() ?? [];
      for (const c of events.length ? events : [e]) points.push(at(c));
      draw?.(points);
    },
    pointerup(e) {
      if (e.pointerId !== id) return; id = null;
      const size = element.getBoundingClientRect().width || 400;
      if (length() / size * 400 < minimum) { tooShort?.(); return; }
      done(new Scribble(measure(points, size), points));
    },
    pointercancel(e) { if (e.pointerId === id) { id = null; tooShort?.(); } },
    keydown(e) { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (!e.repeat) held = performance.now(); },
    keyup(e) { if (!held || (e.key !== ' ' && e.key !== 'Enter')) return; const ms = performance.now() - held; held = 0; done(new Scribble(1 + Math.round(ms / 40))); },
  };
  const before = [element.style.touchAction, element.getAttribute('tabindex')];
  element.style.touchAction = 'none';
  if (element.tabIndex < 0) element.tabIndex = 0;
  for (const [name, f] of Object.entries(on)) element.addEventListener(name, f);
  return () => {
    for (const [name, f] of Object.entries(on)) element.removeEventListener(name, f);
    element.style.touchAction = before[0];
    if (before[1] === null) element.removeAttribute('tabindex'); else element.setAttribute('tabindex', before[1]);
  };
}
