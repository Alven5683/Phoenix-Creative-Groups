/**
 * Copies the hero's real HTML onto a canvas, which becomes the print on the glass. Positions are measured from the
 * page, so the HTML stays the only place where the layout is defined and the invisible text sits exactly on top.
 */

type Glyph = { char: string; x: number; y: number };
type TextRun = { element: HTMLElement; font: string; glyphs: Glyph[]; top: number; bottom: number; gradient: boolean };
type Box = { element: HTMLElement; x: number; y: number; width: number; height: number; radius: number };
type Drawing = { svg: SVGSVGElement; x: number; y: number };

export class PagePrint {
  readonly canvas = document.createElement("canvas");
  private readonly ctx = this.canvas.getContext("2d")!;
  private scale = 1;
  private texts: TextRun[] = [];
  private boxes: Box[] = [];
  private drawings: Drawing[] = [];

  constructor(private readonly page: HTMLElement) {}

  /** Call this while the page has no transform. */
  measure(pixelRatio: number) {
    const { page, ctx, canvas } = this;
    const origin = page.getBoundingClientRect();
    this.scale = Math.min(Math.max(pixelRatio, 1.5), 4096 / Math.max(origin.width, origin.height));
    canvas.width = Math.ceil(origin.width * this.scale);
    canvas.height = Math.ceil(origin.height * this.scale);

    this.boxes = [...page.querySelectorAll<HTMLElement>("[data-print=box]")].map((element) => {
      const { left, top, width, height } = element.getBoundingClientRect();
      const radius = parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0;
      return { element, x: left - origin.left, y: top - origin.top, width, height, radius };
    });
    this.drawings = [...page.querySelectorAll<SVGSVGElement>("[data-print=drawing]")].map((svg) => {
      const { left, top } = svg.getBoundingClientRect();
      return { svg, x: left - origin.left, y: top - origin.top };
    });

    this.texts = [];
    const walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const element = node.parentElement!;
      const style = getComputedStyle(element);
      const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      ctx.font = font;
      const metrics = ctx.measureText("H");
      const ascent =
        metrics.fontBoundingBoxAscent / (metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent);
      const glyphs: Glyph[] = [];
      let top = Infinity;
      let bottom = 0;
      const text = node.textContent ?? "";
      for (let i = 0; i < text.length; i++) {
        if (!text[i].trim()) continue;
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const rect = range.getBoundingClientRect();
        if (!rect.width) continue;
        const y = rect.top - origin.top;
        glyphs.push({
          char: style.textTransform === "uppercase" ? text[i].toUpperCase() : text[i],
          x: rect.left - origin.left,
          y: y + rect.height * ascent,
        });
        top = Math.min(top, y);
        bottom = Math.max(bottom, y + rect.height);
      }
      if (glyphs.length) this.texts.push({ element, font, glyphs, top, bottom, gradient: "gradient" in element.dataset });
    }
  }

  /** Reads each element's current colour, so hover styles and their transitions stay in the stylesheet. */
  paint() {
    const { ctx, canvas, scale } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.scale(scale, scale);

    for (const drawing of this.drawings) this.draw(drawing);
    for (const { element, x, y, width, height, radius } of this.boxes) {
      ctx.fillStyle = getComputedStyle(element).getPropertyValue("--box");
      ctx.beginPath();
      ctx.roundRect(x, y, width, height, radius);
      ctx.fill();
    }

    for (const { element, font, glyphs, top, bottom, gradient } of this.texts) {
      const ink = getComputedStyle(element).getPropertyValue("--ink");
      if (gradient) {
        const fill = ctx.createLinearGradient(0, top, 0, bottom);
        fill.addColorStop(0, "#dcdce0");
        fill.addColorStop(1, "#bdbdc3");
        ctx.fillStyle = fill;
      } else {
        ctx.fillStyle = ink;
      }
      ctx.font = font;
      for (const { char, x, y } of glyphs) ctx.fillText(char, x, y);

      if (element.closest("[data-underline]")?.matches(":hover, :focus-visible")) {
        const first = glyphs[0];
        const last = glyphs[glyphs.length - 1];
        ctx.fillRect(first.x, first.y + 4, last.x + ctx.measureText(last.char).width - first.x, 1);
      }
    }
  }

  private draw({ svg, x, y }: Drawing) {
    const { ctx } = this;
    const style = getComputedStyle(svg);
    for (const path of svg.querySelectorAll("path")) {
      const matrix = path.getCTM();
      if (!matrix) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.transform(matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f);
      ctx.fillStyle = style.color;
      if ("fade" in svg.dataset) {
        const { y: top, height } = svg.viewBox.baseVal;
        const fade = ctx.createLinearGradient(0, top, 0, top + height * 0.86);
        fade.addColorStop(0, "rgba(255, 255, 255, 1)");
        fade.addColorStop(1, "rgba(255, 255, 255, 0.08)");
        ctx.fillStyle = fade;
      }
      ctx.globalAlpha = Number(style.opacity);
      ctx.fill(new Path2D(path.getAttribute("d") ?? ""));
      ctx.restore();
    }
  }
}
