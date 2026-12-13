export const websiteTypes = [
  { key: "business", label: "Business website", detail: "Services and SEO basics", price: 750 },
  { key: "basic", label: "Basic website", detail: "A landing page or portfolio", price: 450 },
  { key: "ecommerce", label: "Online store", detail: "Products and payments", price: 1150 },
] as const;

export const pageRanges = [
  { key: "1-5", label: "1 to 5 pages", price: 0, weeks: 2, billedPages: 5 },
  { key: "6-10", label: "6 to 10 pages", price: 100, weeks: 3, billedPages: 10 },
  { key: "11-20", label: "11 to 20 pages", price: 200, weeks: 4, billedPages: 20 },
  { key: "20+", label: "More than 20 pages", price: 300, weeks: 6, billedPages: 25 },
] as const;

export const designs = [
  { key: "template", label: "Template", detail: "A proven layout in your colors", price: 0 },
  { key: "custom", label: "Custom design", detail: "Designed from scratch for your brand", price: 500 },
] as const;

type Feature = {
  key: string;
  label: string;
  price: number;
  perPage?: boolean;
  /** Only offered for this type of website. */
  only?: WebsiteType;
};

export const features: Feature[] = [
  { key: "ecommerce", label: "Cart and checkout", price: 1000, only: "ecommerce" },
  { key: "seo", label: "SEO optimization", price: 250 },
  { key: "cms", label: "Content management system", price: 200 },
  { key: "content", label: "Content writing", price: 50, perPage: true },
  { key: "database", label: "Database integration", price: 300 },
];

export type WebsiteType = (typeof websiteTypes)[number]["key"];
export type PageRange = (typeof pageRanges)[number]["key"];
export type Design = (typeof designs)[number]["key"];
export type Selection = { type: WebsiteType; pages: PageRange; design: Design; features: string[] };

const byKey = <T extends { key: string }>(items: readonly T[], key: string) => items.find((item) => item.key === key)!;

export function estimate({ type, pages, design, features: chosen }: Selection) {
  const website = byKey(websiteTypes, type);
  const range = byKey(pageRanges, pages);
  const look = byKey(designs, design);
  const included = features.filter((f) => (!f.only || f.only === type) && chosen.includes(f.key));

  const lines = [
    { label: website.label, price: website.price },
    { label: range.label, price: range.price },
    { label: look.label, price: look.price },
    ...included.map((f) => ({ label: f.label, price: f.perPage ? f.price * range.billedPages : f.price })),
  ];
  return {
    lines,
    total: lines.reduce((sum, line) => sum + line.price, 0),
    weeks: range.weeks,
    summary: { type: website.label, pages: range.label, design: look.label, features: included.map((f) => f.label) },
  };
}

export const usd = (amount: number) => `$${amount.toLocaleString("en-US")}`;
