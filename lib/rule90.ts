/**
 * Rule 90, a one-dimensional cellular automaton. Each row is one generation,
 * and every cell is the XOR of its two neighbours in the row before. A single
 * set bit grows into a Sierpinski triangle.
 *
 * The cells live on a ring whose size is a power of two. There, everything a
 * bit starts has cancelled itself out after half a ring of generations, so the
 * rows never fill up. New bits are dropped in at a steady pace to replace the
 * ones that have run their course.
 */

const LIVE = 2.5; // how many dropped-in bits are still unfolding at any time
const WARM_UP = 1200; // generations run before anyone looks

export class Lace {
  /** Cells on the ring. */
  ring = 0;
  /** Cells in view, centred on the ring. */
  cols = 0;
  generation = 0;
  /** The generations kept, newest first. */
  rows: Uint8Array[] = [];
  private random = 0;
  private due = 0; // the generation the next bit is dropped in

  /** The same seed always gives the same rows, so everyone starts on the same picture. */
  constructor(private readonly seed: number) {}

  /** Where the view starts on the ring. */
  get left(): number {
    return (this.ring - this.cols) >> 1;
  }

  /**
   * Sizes the ring for a view `cols` wide, keeping `keep` generations.
   * A different ring is a different computation, so it starts over.
   */
  fit(cols: number, keep: number): void {
    let ring = 128;
    while (ring < cols) ring *= 2;
    this.cols = cols;
    if (ring === this.ring) return;
    this.ring = ring;
    this.random = this.seed;
    this.generation = 0;
    this.due = 0;
    this.rows = [new Uint8Array(ring)];
    for (let i = 0; i < WARM_UP; i++) this.step(keep);
  }

  /** Works out the next generation. `touched` is a column in view to set a bit in. */
  step(keep: number, touched = -1): void {
    const { ring, cols, left } = this;
    const prev = this.rows[0];
    const row = new Uint8Array(ring);
    for (let i = 0; i < ring; i++) {
      row[i] = prev[(i + ring - 1) % ring] ^ prev[(i + 1) % ring];
    }
    if (this.generation >= this.due) {
      // Somewhere in view, or just off either edge.
      const span = Math.min(ring, Math.round(cols * 1.3));
      const at = left + Math.floor((cols - span) / 2 + this.next() * span);
      row[(at + ring) % ring] ^= 1;
      this.due = this.generation + Math.round((ring / 2 / LIVE) * (0.55 + 0.9 * this.next()));
    }
    if (touched >= 0) row[(left + touched) % ring] ^= 1;
    this.rows.unshift(row);
    if (this.rows.length > keep) this.rows.length = keep;
    this.generation++;
  }

  private next(): number {
    this.random = (Math.imul(this.random, 1664525) + 1013904223) >>> 0;
    return this.random / 4294967296;
  }
}

/** 0 below `from`, 1 above `to`, eased in between. */
function smooth(from: number, to: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

/**
 * How a row is drawn at `depth`, from 0 at the top to 1 at the bottom. Older
 * generations lose strength, and a growing share of their bits, on the way down.
 */
export function fade(depth: number): { kept: number; alpha: number } {
  return {
    kept: 1 - smooth(0.1, 0.6, depth),
    alpha: 0.12 + 0.88 * (1 - smooth(0.06, 0.42, depth)),
  };
}

/** A stable 0..1 number for a cell, so a bit that has faded out stays out. */
export function grain(x: number, y: number): number {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** Picked for its first frame. */
export const SEED = 11;
