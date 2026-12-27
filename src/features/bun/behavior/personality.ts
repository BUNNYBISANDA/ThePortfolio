/** Seeded variation: the same seed always produces the same "random" habits, within fixed limits. */
export function personality(seed = 2025) {
  let s = seed;
  const next = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return { between: (a: number, b: number) => a + next() * (b - a), sign: () => (next() < .5 ? -1 : 1) };
}
