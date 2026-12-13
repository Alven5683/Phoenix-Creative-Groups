export type Section = {
  id: string;
  /** Text only. It can hold HTML entities such as &amp; but never a tag. */
  label: string;
  nested: boolean;
};

function slugify(label: string) {
  return label
    .replace(/&(?:rsquo|lsquo|apos|#0?39|#x27|#821[67]);|[’‘']/gi, "")
    .replace(/&[a-z0-9#]+;/gi, " ")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Reads the headings out of an article, so its page can list them, and gives each one an id to link to. Tables get a
 * wrapper too, so a wide one scrolls by itself instead of stretching the page.
 */
export function outline(html: string): { html: string; sections: Section[] } {
  const sections: Section[] = [];
  const used = new Set<string>();

  const withIds = html.replace(/<h([1-3])\b([^>]*)>([\s\S]*?)<\/h\1>/gi, (heading, level, attributes, inner) => {
    const label = inner.replace(/<[^>]*>/g, "").replace(/</g, "&lt;").replace(/\s+/g, " ").trim();
    if (!label.replace(/&nbsp;/gi, "").trim()) return heading;

    const own = /\sid=["']?([^"'\s>]+)/i.exec(attributes)?.[1];
    // The prefix keeps a heading like "Links" from clashing with names the browser uses, which the sanitizer removes.
    const base = own ?? `section-${slugify(label) || sections.length + 1}`;
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);

    sections.push({ id, label, nested: level === "3" });
    return own ? heading : `<h${level} id="${id}"${attributes}>${inner}</h${level}>`;
  });

  return {
    html: withIds.replace(/<table\b/gi, '<div class="table-scroll"><table').replace(/<\/table>/gi, "</table></div>"),
    sections,
  };
}
