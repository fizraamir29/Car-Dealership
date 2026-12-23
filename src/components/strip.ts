"use client";
/**
 * Plays a film as separate pictures, so scrolling can move it to any moment, forwards or back.
 * Every eighth picture loads first; the gaps fill in afterwards, and neighbours are blended.
 */
export class Strip {
  private pics: (HTMLImageElement | undefined)[];
  private ctx: CanvasRenderingContext2D;
  private last = -1;
  private started = false;
  private dead = false;
  constructor(private canvas: HTMLCanvasElement, private dir: string, private count: number, private fit: (w: number, h: number, t: number) => { w: number; x: number; y: number }, private ratio: number) {
    this.pics = new Array(count);
    this.ctx = canvas.getContext("2d")!;
  }
  load(onFirst?: () => void) {
    if (this.started) return;
    this.started = true;
    const size = innerWidth < 801 ? "s" : "l";
    const order: number[] = [];
    for (const step of [8, 4, 2, 1]) for (let i = 0; i < this.count; i += step) if (!order.includes(i)) order.push(i);
    let next = 0;
    const one = () => {
      if (this.dead || next >= order.length) return;
      const i = order[next++], im = new Image();
      im.decoding = "async";
      im.onload = () => { im.decode().catch(() => {}).then(() => { this.pics[i] = im; if (i === 0) onFirst?.(); this.last = -1; this.redraw(); one(); }); };
      im.onerror = one;
      im.src = `/frames/${this.dir}/${size}/${String(i).padStart(3, "0")}.webp`;
    };
    for (let k = 0; k < 6; k++) one();
  }
  private t = 0;
  private near(i: number, by: number) { for (let k = i; k >= 0 && k < this.count; k += by) if (this.pics[k]) return k; return -1; }
  resize() {
    const r = this.canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio, 1.5);
    const w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (w && (this.canvas.width !== w || this.canvas.height !== h)) { this.canvas.width = w; this.canvas.height = h; this.last = -1; this.redraw(); }
  }
  private redraw() { this.draw(this.t); }
  draw(t: number) {
    this.t = Math.min(1, Math.max(0, t));
    const at = this.t * (this.count - 1);
    if (Math.abs(at - this.last) < 0.04) return;
    const a = this.near(Math.floor(at), -1), b = this.near(Math.ceil(at), 1);
    if (a < 0 && b < 0) return;
    this.last = at;
    const { width: W, height: H } = this.canvas, f = this.fit(W, H, this.t), h = f.w / this.ratio;
    const put = (i: number, alpha: number) => { this.ctx.globalAlpha = alpha; this.ctx.drawImage(this.pics[i]!, f.x, f.y, f.w, h); };
    this.ctx.clearRect(0, 0, W, H);
    if (a < 0 || b < 0 || a === b) put(a < 0 ? b : a, 1);
    else { put(a, 1); put(b, (at - a) / (b - a)); }
    this.ctx.globalAlpha = 1;
  }
  stop() { this.dead = true; }
}
