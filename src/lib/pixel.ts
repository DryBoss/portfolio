/**
 * Pixel art as SVG paths. Art is drawn as rows of text (`#` is a filled
 * pixel) or plotted on a small canvas, then turned into one path with a
 * rectangle per horizontal run, rendered with crisp edges.
 */

export type PixelShape = { d: string; width: number; height: number };

export function shapeFromRows(rows: readonly string[]): PixelShape {
  let d = "";
  rows.forEach((row, y) => {
    for (const match of row.matchAll(/#+/g)) {
      d += `M${match.index} ${y}h${match[0].length}v1h-${match[0].length}z`;
    }
  });
  return { d, width: Math.max(...rows.map((row) => row.length)), height: rows.length };
}

/** A tiny drawing surface for art that is easier plotted than typed. */
export class PixelCanvas {
  private readonly cells: boolean[][];

  constructor(
    readonly width: number,
    readonly height: number,
  ) {
    this.cells = Array.from({ length: height }, () => Array<boolean>(width).fill(false));
  }

  set(x: number, y: number, on = true): this {
    const cx = Math.round(x);
    const cy = Math.round(y);
    if (cx >= 0 && cy >= 0 && cx < this.width && cy < this.height) this.cells[cy][cx] = on;
    return this;
  }

  rect(x: number, y: number, w: number, h: number, on = true): this {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, on);
    return this;
  }

  /** Bresenham line between two pixel centres. */
  line(x0: number, y0: number, x1: number, y1: number): this {
    let x = x0;
    let y = y0;
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.set(x, y);
      if (x === x1 && y === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y += sy;
      }
    }
    return this;
  }

  /** Outline of an ellipse centred on (cx, cy), rotated by `degrees`. */
  ellipse(cx: number, cy: number, rx: number, ry: number, degrees = 0): this {
    const a = (degrees * Math.PI) / 180;
    for (let step = 0; step < 360; step++) {
      const t = (step * Math.PI) / 180;
      const x = rx * Math.cos(t);
      const y = ry * Math.sin(t);
      this.set(cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a));
    }
    return this;
  }

  toRows(): string[] {
    return this.cells.map((row) => row.map((on) => (on ? "#" : ".")).join(""));
  }

  toShape(): PixelShape {
    return shapeFromRows(this.toRows());
  }
}
