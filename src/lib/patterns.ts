// 表紙画像がない作品のために、石を並べた絵柄をつくる

export const patterns = ['wave', 'blocks', 'rings', 'resolution'] as const;
export type Pattern = (typeof patterns)[number];

export type Disc = { x: number; y: number; r: number; tone: 'dim' | 'main' | 'hot' };

export const W = 24;
export const H = 16;

function grid(tone: (x: number, y: number) => [number, Disc['tone']]): Disc[] {
  return Array.from({ length: W * H }, (_, i) => {
    const x = (i % W) + 0.5;
    const y = Math.floor(i / W) + 0.5;
    const [r, t] = tone(x, y);
    return { x, y, r, tone: t };
  });
}

const draw: Record<Pattern, (seed: number) => Disc[]> = {
  // 丘と太陽のような波。作品ごとに位相が変わる
  wave: (seed) =>
    grid((x, y) => {
      const top = 8.5 + Math.sin(x * 0.33 + seed) * 2.6 + Math.sin(x * 0.14 + seed * 2) * 1.8;
      const depth = y - top;
      if (depth < 0) return [0.16, 'dim'];
      return depth < 1 ? [0.44, 'hot'] : [Math.max(0.14, 0.44 - depth * 0.04), 'main'];
    }),

  // 1つの円を4ブロックに分けると、継ぎ目がずれる
  blocks: () =>
    grid((x, y) => {
      const right = x > W / 2;
      const low = y > H / 2;
      const dx = right ? 1.6 : -0.6;
      const dy = right === low ? -1.4 : 1.2;
      const d = Math.hypot(x - W / 2 - dx, y - H / 2 - dy);
      if (d > 6.4) return [0.16, 'dim'];
      return [0.44, right && !low ? 'hot' : 'main'];
    }),

  // 2つの基地局から広がる電波
  rings: () =>
    grid((x, y) => {
      const a = Math.hypot(x - 7.5, y - 9.5);
      const b = Math.hypot(x - 17.5, y - 5.5);
      if (Math.min(a, b) < 1.1) return [0.46, 'hot'];
      const v = (Math.cos(a * 1.5) / (1 + a * 0.09) + Math.cos(b * 1.5) / (1 + b * 0.09)) / 2;
      return v > 0.08 ? [0.2 + v * 0.36, 'main'] : [0.15, 'dim'];
    }),

  // 左から右へ、同じ風景の解像度が上がっていく
  resolution: () =>
    [4, 2, 1].flatMap((size, part) => {
      const out: Disc[] = [];
      for (let y = size / 2; y < H; y += size) {
        for (let x = part * 8 + size / 2; x < part * 8 + 8; x += size) {
          const hill = 10 + Math.sin(x * 0.42 + 0.6) * 2.2;
          const sun = Math.hypot(x - 17, y - 4.6) < 3;
          const tone = sun ? 'hot' : y > hill ? 'main' : 'dim';
          out.push({ x, y, r: size * (tone === 'dim' ? 0.18 : 0.45), tone });
        }
      }
      return out;
    }),
};

export function discs(pattern: Pattern, key: string): Disc[] {
  const seed = [...key].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 7;
  return draw[pattern](seed);
}
