/**
 * A small, real Bloom filter: the data structure from the "Bouncer Pattern"
 * article, sized for a list of tools instead of a table of usernames.
 */
export const BITS = 256;
export const HASHES = 3;

const ALIASES: Record<string, string> = {
  js: "javascript",
  ts: "typescript",
  py: "python",
  cpp: "c++",
  k8s: "kubernetes",
  postgres: "postgresql",
  psql: "postgresql",
  mongo: "mongodb",
  tailwind: "tailwindcss",
  ws: "websockets",
  websocket: "websockets",
  html5: "html",
  css3: "css",
};

/** "Next.js", "nextjs" and "next" should all hash to the same bits. */
export function normalize(input: string): string {
  const key = input.toLowerCase().replace(/[^a-z0-9+#]/g, "");
  if (Object.hasOwn(ALIASES, key)) return ALIASES[key];
  return key.length > 2 ? key.replace(/js$/, "") : key;
}

function fnv1a(text: string, seed: number): number {
  let hash = seed;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  // Final mix, so short strings still spread over the low bits.
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  return hash >>> 0;
}

/** Bit positions for a normalized key. The odd step keeps them distinct. */
export function positions(key: string): number[] {
  const start = fnv1a(key, 0x811c9dc5);
  const step = fnv1a(key, 0x9e3779b9) | 1;
  return Array.from({ length: HASHES }, (_, i) => (start + i * (step >>> 0)) % BITS);
}

/** For each bit, the index of the first item that set it, or -1 if unset. */
export function buildFilter(items: string[]): number[] {
  const bits = new Array<number>(BITS).fill(-1);
  items.forEach((item, i) => {
    for (const p of positions(normalize(item))) if (bits[p] === -1) bits[p] = i;
  });
  return bits;
}
