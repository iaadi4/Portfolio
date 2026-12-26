"use client";

import { useEffect, useRef } from "react";

/**
 * The field of pixels behind the top of the page: slow-moving noise, drawn
 * with an ordered dither so that density reads as shade. Purely decorative.
 */

const PITCH = 5; // CSS pixels from one cell to the next
const DOT = 3; // CSS pixels of each cell that are filled
const FPS = 8;
const START = 900; // seconds into the drift: a frame with the masses out at the sides

// 8x8 Bayer matrix: the order in which a block's cells switch on.
const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36,
  14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41,
  51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55,
  23, 61, 29, 53, 21,
];

function hash(x: number, y: number): number {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** Smooth value noise in 0..1. */
function noise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** 0 below `from`, 1 above `to`, eased in between. */
function smooth(from: number, to: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

export default function DitherField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    let color = "";
    let pitch = PITCH;
    let dot = DOT;
    let cols = 0;
    let rows = 0;
    let seconds = START;
    let last = 0;
    let frame = 0;
    let timer = 0;
    let onScreen = true;

    function measure() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const box = canvas!.getBoundingClientRect();
      pitch = Math.round(PITCH * dpr);
      dot = Math.round(DOT * dpr);
      canvas!.width = Math.round(box.width * dpr);
      canvas!.height = Math.round(box.height * dpr);
      cols = Math.ceil(canvas!.width / pitch);
      rows = Math.ceil(canvas!.height / pitch);
      color = getComputedStyle(canvas!).color;
    }

    function draw() {
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      ctx!.fillStyle = color;
      const drift = seconds * 0.02;

      for (let j = 0; j < rows; j++) {
        const depth = j / rows; // 0 at the top, 1 at the bottom
        const hazeReach = 1 - smooth(0.3, 0.95, depth);
        if (hazeReach === 0) break; // nothing is drawn below here
        const y = j * PITCH;
        // Full strength at the top, a faint wash by the time the text starts,
        // and gone by the bottom edge.
        ctx!.globalAlpha =
          (0.09 + 0.91 * (1 - smooth(0.08, 0.4, depth))) * Math.min(1, 2 - 2 * depth);
        ctx!.beginPath();

        for (let i = 0; i < cols; i++) {
          const x = i * PITCH;
          const broad = noise(x / 270 + drift, y / 170 - drift * 0.4);
          const mid = noise(x / 105 - drift * 1.3 + 31, y / 85 + drift * 0.6 + 17);
          const fine = noise(x / 36 + 7, y / 30 + 3 + drift * 0.5);
          const n = broad * 0.6 + mid * 0.3 + fine * 0.1;
          // Solid masses hang from the top edge, lower where the broad noise is high.
          const hang = 1 - smooth(0.06, 0.66, depth - (broad - 0.5) * 0.3);
          const mass = smooth(0.34, 0.62, n) * hang;
          const haze = smooth(0.32, 0.75, n) * 0.26 * hazeReach;
          if (Math.max(mass, haze) > (BAYER[(j & 7) * 8 + (i & 7)] + 0.5) / 64) {
            ctx!.rect(i * pitch, j * pitch, dot, dot);
          }
        }
        ctx!.fill(); // one fill per row
      }
      canvas!.dataset.ready = "";
    }

    // A timer between frames, so the page isn't woken 60 times a second
    // to draw 8 of them.
    function tick(now: number) {
      seconds += Math.min(now - last, 250) / 1000;
      last = now;
      draw();
      timer = window.setTimeout(() => {
        frame = requestAnimationFrame(tick);
      }, 1000 / FPS);
    }

    function stop() {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    }

    function sync() {
      stop();
      if (onScreen && !document.hidden && !reduced.matches) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }

    function redraw() {
      measure();
      draw();
    }

    redraw();
    sync();

    const resize = new ResizeObserver(redraw);
    resize.observe(canvas);
    const visible = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    visible.observe(canvas);
    // The colour comes from CSS, so pick it up again when the theme changes.
    const theme = new MutationObserver(redraw);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    scheme.addEventListener("change", redraw);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);

    return () => {
      stop();
      resize.disconnect();
      visible.disconnect();
      theme.disconnect();
      scheme.removeEventListener("change", redraw);
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return <canvas ref={ref} className="field" aria-hidden="true" />;
}
