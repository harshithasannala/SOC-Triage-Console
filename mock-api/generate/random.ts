/** Small seeded generator (mulberry32), so the same seed always writes the same data file. */
export function createRandom(seed: number) {
  let state = seed;
  const next = () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
  const pick = <T>(items: readonly T[]): T => items[int(0, items.length - 1)];
  const chance = (probability: number) => next() < probability;
  const hex = (length: number) => Array.from({ length }, () => int(0, 15).toString(16)).join('');
  const weighted = <T extends { weight: number }>(items: readonly T[]): T => {
    let remaining = next() * items.reduce((sum, item) => sum + item.weight, 0);
    return items.find((item) => (remaining -= item.weight) < 0) ?? items[items.length - 1];
  };
  return { int, pick, chance, hex, weighted };
}

export type Random = ReturnType<typeof createRandom>;
