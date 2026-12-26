"use client";

import { useEffect, useRef } from "react";
import { Lace, SEED, fade, grain } from "@/lib/rule90";

/**
 * The field behind the top of the page is a running computation, not a
 * texture: Rule 90, worked out one generation at a time with the newest at the
 * top (see lib/rule90.ts). Moving the pointer across the field sets more bits.
 */

const PITCH = 5; // CSS pixels from one cell to the next
const DOT = 3; // CSS pixels of each cell that are filled
const IDLE = 2.5; // generations a second, left alone
const BUSY = 14; // generations a second while the pointer is adding bits

export default function BitField() {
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
    let rows = 0;
    const lace = new Lace(SEED);
    let timer = 0;
    let frame = 0;
    let onScreen = true;
    let touched = -1; // a column the pointer has asked for, or -1
    let busyUntil = 0;
    let lastX = -1e9;

    function measure() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const box = canvas!.getBoundingClientRect();
      pitch = Math.round(PITCH * dpr);
      dot = Math.round(DOT * dpr);
      canvas!.width = Math.round(box.width * dpr);
      canvas!.height = Math.round(box.height * dpr);
      rows = Math.ceil(canvas!.height / pitch);
      lace.fit(Math.ceil(canvas!.width / pitch), rows);
      color = getComputedStyle(canvas!).color;
    }

    function draw() {
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      ctx!.fillStyle = color;
      const { cols, left, generation } = lace;

      for (let j = 0; j < rows && j < lace.rows.length; j++) {
        const { kept, alpha } = fade(j / rows);
        if (kept === 0) break;
        ctx!.globalAlpha = alpha;
        ctx!.beginPath();
        const row = lace.rows[j];
        const born = generation - j;
        for (let i = 0; i < cols; i++) {
          if (row[left + i] && grain(i, born) < kept) {
            ctx!.rect(i * pitch, j * pitch, dot, dot);
          }
        }
        ctx!.fill(); // one fill per row
      }
      canvas!.dataset.ready = "";
    }

    function tick() {
      lace.step(rows, touched);
      touched = -1;
      draw();
      const rate = performance.now() < busyUntil ? BUSY : IDLE;
      timer = window.setTimeout(() => {
        frame = requestAnimationFrame(tick);
      }, 1000 / rate);
    }

    function stop() {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    }

    function sync() {
      stop();
      if (onScreen && !document.hidden && !reduced.matches) {
        timer = window.setTimeout(() => {
          frame = requestAnimationFrame(tick);
        }, 1000 / IDLE);
      }
    }

    function redraw() {
      measure();
      draw();
    }

    // The pointer sets the bit under it in the newest row.
    function onPointer(event: PointerEvent) {
      if (!onScreen || reduced.matches) return;
      const box = canvas!.getBoundingClientRect();
      if (event.clientY < box.top || event.clientY > box.top + box.height * 0.62) return;
      if (Math.abs(event.clientX - lastX) < 28) return;
      lastX = event.clientX;
      touched = Math.floor((event.clientX - box.left) / PITCH);
      const now = performance.now();
      const wasBusy = now < busyUntil;
      busyUntil = now + 900;
      if (!wasBusy) {
        stop();
        frame = requestAnimationFrame(tick);
      }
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
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });

    return () => {
      stop();
      resize.disconnect();
      visible.disconnect();
      theme.disconnect();
      scheme.removeEventListener("change", redraw);
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  return (
    <div className="field" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
