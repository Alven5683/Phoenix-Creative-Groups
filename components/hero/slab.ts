import { BufferAttribute, BufferGeometry, DynamicDrawUsage, ShapeUtils, Vector2 } from "three";

export type Point = { x: number; y: number };
export type SlabSize = { radius: number; depth: number; bevel: number };

/** Points along each rounded corner, and steps across each bevel. */
const CORNER = 8;
const BEVEL = 3;

const isCounterClockwise = (points: Point[]) => ShapeUtils.area(points as Vector2[]) > 0;

/** Moves every edge of a counter-clockwise outline inward by its own distance. */
function insetOutline(points: Point[], insets: number[]): Point[] {
  const n = points.length;
  const edges = points.map((p, i) => {
    const q = points[(i + 1) % n];
    const length = Math.hypot(q.x - p.x, q.y - p.y) || 1;
    const dir = { x: (q.x - p.x) / length, y: (q.y - p.y) / length };
    return { dir, x: p.x - dir.y * insets[i], y: p.y + dir.x * insets[i] };
  });
  return points.map((p, i) => {
    const a = edges[(i + n - 1) % n];
    const b = edges[i];
    const cross = a.dir.x * b.dir.y - a.dir.y * b.dir.x;
    if (Math.abs(cross) < 0.02) {
      // Almost a straight line, where the two edges have no usable crossing point.
      const inset = (insets[(i + n - 1) % n] + insets[i]) / 2;
      return { x: p.x - ((a.dir.y + b.dir.y) / 2) * inset, y: p.y + ((a.dir.x + b.dir.x) / 2) * inset };
    }
    const t = ((b.x - a.x) * b.dir.y - (b.y - a.y) * b.dir.x) / cross;
    return { x: a.x + a.dir.x * t, y: a.y + a.dir.y * t };
  });
}

/**
 * One thick piece of glass with rounded corners and a bevelled rim, plus the flat sheet its text is printed on.
 * It's an extrusion like three's ExtrudeGeometry, but it keeps its buffers and has smooth corners, because the cut
 * lines move and the outlines change about 45 times a second. The top face sits at z = 0.
 */
export class Slab {
  readonly glass = new BufferGeometry();
  readonly print = new BufferGeometry();
  private readonly ring: number;
  private readonly rim: Vector2[];
  private readonly sideIndices: number;

  constructor(private readonly corners: number) {
    const n = (this.ring = corners * (CORNER + 1));
    const rings = 2 * (BEVEL + 1);
    this.rim = Array.from({ length: n }, () => new Vector2());
    this.sideIndices = (rings - 1) * n * 6;

    const index = new Uint16Array(this.sideIndices + 2 * (n - 2) * 3);
    let at = 0;
    for (let r = 0; r < rings - 1; r++) {
      for (let i = 0; i < n; i++) {
        const next = (i + 1) % n;
        const [a, b, c, d] = [r * n + i, (r + 1) * n + i, (r + 1) * n + next, r * n + next];
        index.set([a, b, d, b, c, d], at);
        at += 6;
      }
    }
    const buffer = (size: number, items: number) =>
      new BufferAttribute(new Float32Array(size * items), items).setUsage(DynamicDrawUsage);
    this.glass.setAttribute("position", buffer(rings * n, 3));
    this.glass.setAttribute("normal", buffer(rings * n, 3));
    this.glass.setIndex(new BufferAttribute(index, 1).setUsage(DynamicDrawUsage));
    this.print.setAttribute("position", buffer(n, 3));
    this.print.setAttribute("uv", buffer(n, 2));
    this.print.setIndex(new BufferAttribute(new Uint16Array((n - 2) * 3), 1).setUsage(DynamicDrawUsage));
  }

  /** `insets` holds one distance per edge, where edge i runs from point i to the next one. */
  update(points: Point[], insets: number[], size: SlabSize, uv: (x: number, y: number) => [number, number]) {
    let outline = points;
    let distances = insets;
    if (!isCounterClockwise(points)) {
      outline = [...points].reverse();
      const last = insets.length - 1;
      distances = outline.map((_, i) => insets[(2 * last - i) % insets.length]);
    }
    const inner = insetOutline(outline, distances);

    const { ring: n, corners } = this;
    const position = this.glass.attributes.position as BufferAttribute;
    const normal = this.glass.attributes.normal as BufferAttribute;
    const { depth, bevel } = size;

    for (let c = 0; c < corners; c++) {
      const v = inner[c];
      const before = inner[(c + corners - 1) % corners];
      const after = inner[(c + 1) % corners];
      const lengthIn = Math.hypot(v.x - before.x, v.y - before.y) || 1;
      const lengthOut = Math.hypot(after.x - v.x, after.y - v.y) || 1;
      const inX = (v.x - before.x) / lengthIn;
      const inY = (v.y - before.y) / lengthIn;
      const outX = (after.x - v.x) / lengthOut;
      const outY = (after.y - v.y) / lengthOut;

      const turn = Math.atan2(inX * outY - inY * outX, inX * outX + inY * outY);
      const bend = Math.tan(Math.abs(turn) / 2);
      const tangent = Math.min(size.radius * bend, lengthIn * 0.45, lengthOut * 0.45);
      const radius = (bend > 1e-4 ? tangent / bend : 0) * Math.sign(turn);
      // The outward side of the incoming edge, and the centre of the circle that rounds this corner.
      const nx = inY;
      const ny = -inX;
      const centerX = v.x - inX * tangent - nx * radius;
      const centerY = v.y - inY * tangent - ny * radius;

      for (let k = 0; k <= CORNER; k++) {
        const angle = (turn * k) / CORNER;
        const x = nx * Math.cos(angle) - ny * Math.sin(angle);
        const y = nx * Math.sin(angle) + ny * Math.cos(angle);
        const px = centerX + x * radius;
        const py = centerY + y * radius;
        const i = c * (CORNER + 1) + k;
        for (let step = 0; step <= BEVEL; step++) {
          const t = (step / BEVEL) * (Math.PI / 2);
          const inset = bevel * (1 - Math.sin(t));
          const drop = bevel * (1 - Math.cos(t));
          const top = step * n + i;
          const bottom = (2 * BEVEL + 1 - step) * n + i;
          position.setXYZ(top, px - x * inset, py - y * inset, -drop);
          normal.setXYZ(top, x * Math.sin(t), y * Math.sin(t), Math.cos(t));
          position.setXYZ(bottom, px - x * inset, py - y * inset, -(2 * bevel + depth) + drop);
          normal.setXYZ(bottom, x * Math.sin(t), y * Math.sin(t), -Math.cos(t));
        }
        this.rim[i].set(px - x * bevel, py - y * bevel);
      }
    }

    const faces = ShapeUtils.triangulateShape(this.rim, []);
    const index = this.glass.index!;
    const printIndex = this.print.index!;
    const printPosition = this.print.attributes.position as BufferAttribute;
    const printUv = this.print.attributes.uv as BufferAttribute;
    const bottomRing = (2 * BEVEL + 1) * n;
    const spare = (n - 2) * 3;
    for (let f = 0; f < n - 2; f++) {
      // Triangulation can need fewer faces than expected, and the rest collapse to nothing.
      const [a, b, c] = faces[f] ?? [0, 0, 0];
      const at = f * 3;
      index.setX(this.sideIndices + at, a);
      index.setX(this.sideIndices + at + 1, b);
      index.setX(this.sideIndices + at + 2, c);
      index.setX(this.sideIndices + spare + at, bottomRing + a);
      index.setX(this.sideIndices + spare + at + 1, bottomRing + c);
      index.setX(this.sideIndices + spare + at + 2, bottomRing + b);
      printIndex.setX(at, a);
      printIndex.setX(at + 1, b);
      printIndex.setX(at + 2, c);
    }
    this.rim.forEach(({ x, y }, i) => {
      printPosition.setXYZ(i, x, y, 0.5);
      printUv.setXY(i, ...uv(x, y));
    });
    for (const attribute of [position, normal, index, printPosition, printUv, printIndex]) attribute.needsUpdate = true;
  }

  dispose() {
    this.glass.dispose();
    this.print.dispose();
  }
}
