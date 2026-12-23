// トップの盤面。文字を石の並びに直して描き、触れた石や波が届いた石を裏返す。

type Word = { wide: string[]; narrow: string[] };
const DIM = 0;
const MAIN = 1;
const HOT = 2;
const FLIP_MS = 420;
const HOLD_MS = 650;
const RADIUS = [0.36, 0.46, 0.46];

export function mountBoard(root: HTMLElement, slider: HTMLInputElement, button: HTMLButtonElement) {
  const canvas = root.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const words: Word[] = JSON.parse(root.dataset.words!);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const css = getComputedStyle(document.documentElement);
  const colors = ['--lapis-disc', '--white', '--red'].map((v) => css.getPropertyValue(v).trim());
  const font = css.getPropertyValue('--font').trim();

  let word = 0;
  let cols = 0;
  let rows = 0;
  let cell = 0;
  let left = 0;
  let width = 0;
  let height = 0;
  let base = new Uint8Array(); // 文字としての色
  let from = new Uint8Array(); // 裏返る前の色
  let to = new Uint8Array(); // 裏返った後の色
  let start = new Float64Array(); // 裏返り始める時刻。0 は静止中
  let hold = new Float64Array(); // 触れた石が元に戻る時刻。0 は対象外
  let frame = 0;

  /** 文字を小さく描いて、マスごとに塗られているかを調べる */
  function sample(lines: string[]) {
    const k = 6;
    const pad = document.createElement('canvas');
    pad.width = cols * k;
    pad.height = rows * k;
    const p = pad.getContext('2d', { willReadFrequently: true })!;
    p.textAlign = 'center';
    p.textBaseline = 'alphabetic';
    const setFont = (px: number) => (p.font = `700 ${px}px ${font}`);
    setFont(100);
    const metrics = lines.map((line) => p.measureText(line));
    const widest = Math.max(...metrics.map((m) => m.actualBoundingBoxLeft + m.actualBoundingBoxRight));
    const tallest = Math.max(...metrics.map((m) => m.actualBoundingBoxAscent + m.actualBoundingBoxDescent));
    const lineHeight = tallest * 1.12;
    const total = lineHeight * (lines.length - 1) + tallest;
    const size = Math.min((pad.width * 0.93) / widest, (pad.height * 0.86) / total);
    setFont(100 * size);
    lines.forEach((line, i) => {
      const m = metrics[i];
      const top = (pad.height - total * size) / 2 + i * lineHeight * size;
      const shift = ((m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2) * size;
      p.fillText(line, pad.width / 2 + shift, top + m.actualBoundingBoxAscent * size);
    });
    const { data } = p.getImageData(0, 0, pad.width, pad.height);
    const out = new Uint8Array(cols * rows);
    for (let i = 0; i < out.length; i++) {
      let sum = 0;
      for (let y = 0; y < k; y++) {
        for (let x = 0; x < k; x++) {
          sum += data[((Math.floor(i / cols) * k + y) * pad.width + (i % cols) * k + x) * 4 + 3];
        }
      }
      out[i] = sum / (k * k * 255) > 0.46 ? MAIN : DIM;
    }
    return out;
  }

  const lines = () => (width < height * 1.25 ? words[word].narrow : words[word].wide);

  /** 裏返りの進み具合。0 が裏返る前、1 が裏返った後 */
  function progress(i: number, now: number) {
    if (!start[i]) return 1;
    const t = Math.min(1, Math.max(0, (now - start[i]) / FLIP_MS));
    return t * t * (3 - 2 * t);
  }

  function paint(now: number) {
    ctx.clearRect(0, 0, width, height);
    const shapes = colors.map(() => new Path2D());
    for (let i = 0; i < to.length; i++) {
      const p = progress(i, now);
      const color = p < 0.5 ? from[i] : to[i];
      const radius = cell * RADIUS[color];
      const x = left + ((i % cols) + 0.5) * cell;
      const y = (Math.floor(i / cols) + 0.5) * cell;
      shapes[color].moveTo(x, y);
      shapes[color].ellipse(x, y, radius * Math.abs(Math.cos(Math.PI * p)), radius, 0, 0, Math.PI * 2);
    }
    shapes.forEach((shape, color) => {
      ctx.fillStyle = colors[color];
      ctx.fill(shape);
    });
  }

  function flip(i: number, color: number, at: number) {
    if (to[i] === color) return;
    from[i] = to[i];
    to[i] = color;
    start[i] = at;
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function tick(now: number) {
    frame = 0;
    let busy = false;
    paint(now);
    for (let i = 0; i < to.length; i++) {
      if (start[i]) {
        busy = true;
        if (now - start[i] >= FLIP_MS) start[i] = 0;
      } else if (hold[i]) {
        busy = true;
        if (now > hold[i]) {
          hold[i] = 0;
          flip(i, base[i], now);
        }
      }
    }
    if (busy && !frame) frame = requestAnimationFrame(tick);
  }

  /** (cx, cy) のマスから波のように広げながら、base の色へ裏返す */
  function wave(cx: number, cy: number) {
    const now = performance.now();
    const step = 900 / cols;
    for (let i = 0; i < base.length; i++) {
      hold[i] = 0;
      if (still.matches) {
        from[i] = to[i] = base[i];
        start[i] = 0;
      } else {
        flip(i, base[i], now + Math.hypot((i % cols) - cx, Math.floor(i / cols) - cy) * step);
      }
    }
    if (still.matches) paint(now);
  }

  function build() {
    const box = root.getBoundingClientRect();
    if (!box.width || !box.height) return;
    width = box.width;
    height = box.height;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    const fine = width < height * 1.25 ? 50 : 104;
    const coarse = width < height * 1.25 ? 10 : 20;
    cols = Math.round(coarse + (fine - coarse) * (Number(slider.value) / 100));
    cell = width / cols;
    rows = Math.max(1, Math.round(height / cell));
    cell = Math.min(cell, height / rows);
    left = (width - cell * cols) / 2;

    base = sample(lines());
    from = new Uint8Array(base.length);
    to = new Uint8Array(base.length);
    start = new Float64Array(base.length);
    hold = new Float64Array(base.length);
    paint(performance.now());
  }

  function next(cx: number, cy: number) {
    word = (word + 1) % words.length;
    base = sample(lines());
    wave(cx, cy);
  }

  function cellAt(event: PointerEvent | MouseEvent): [number, number] {
    const box = root.getBoundingClientRect();
    return [
      Math.floor((event.clientX - box.left - left) / cell),
      Math.floor((event.clientY - box.top) / cell),
    ];
  }

  root.addEventListener('pointermove', (event) => {
    if (still.matches || !cols) return;
    const [cx, cy] = cellAt(event);
    const reach = Math.max(1, cols / 36);
    const now = performance.now();
    const span = Math.ceil(reach);
    for (let y = Math.max(0, cy - span); y <= Math.min(rows - 1, cy + span); y++) {
      for (let x = Math.max(0, cx - span); x <= Math.min(cols - 1, cx + span); x++) {
        const distance = Math.hypot(x - cx, y - cy);
        const i = y * cols + x;
        if (distance > reach || start[i]) continue;
        hold[i] = now + HOLD_MS + distance * 60;
        flip(i, HOT, now);
      }
    }
  });
  root.addEventListener('click', (event) => next(...cellAt(event)));
  button.addEventListener('click', () => next(cols / 2, rows / 2));
  slider.addEventListener('input', () => {
    build();
    wave(cols / 2, rows / 2);
  });

  const sampleText = words.flatMap((w) => w.wide).join('');
  const ready = document.fonts.load(`700 40px ${font}`, sampleText).catch(() => undefined);
  const limit = new Promise((resolve) => setTimeout(resolve, 2500));
  Promise.race([ready, limit]).then(() => {
    let first = true;
    new ResizeObserver(() => {
      const box = root.getBoundingClientRect();
      // スマホのアドレスバーの伸び縮みでは描き直さない
      if (!first && Math.abs(box.width - width) < 1 && Math.abs(box.height - height) < 1) return;
      build();
      if (first) wave(0, rows / 2);
      else {
        from.set(base);
        to.set(base);
        paint(performance.now());
      }
      first = false;
    }).observe(root);
  });
}
