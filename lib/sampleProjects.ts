import { estimate, usd } from "@/lib/estimate";
import { staticServices } from "@/lib/staticServices";
import type { ProjectDetail } from "@/lib/types";

/**
 * Projects we designed as examples, for businesses that don't exist. They're shown after the client work from the admin,
 * and every card and page says what they are. Prices come from the cost calculator and the services page.
 */

const store = estimate({ type: "ecommerce", pages: "6-10", design: "custom", features: ["ecommerce", "cms"] });
const development = staticServices.find(({ slug }) => slug === "custom-web-development")!;
const developmentEstimate = `${development.investment}, ${development.timeline.replace("-", " to ")}`;

const list = (items: string[]) => `<h2>What’s in it</h2><ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;

export const sampleProjects: ProjectDetail[] = [
  {
    _id: "ferncup-online-store",
    sample: true,
    title: "Ferncup: an online store for handmade ceramics",
    description:
      "Shape and glaze are chosen separately, so five products can be shown in nine colors without forty-five product pages.",
    category: "Online store",
    image: "/portfolio/ferncup.webp",
    gallery: ["/portfolio/ferncup-phone.webp"],
    tags: ["Next.js", "MongoDB", "Card payments", "Stock tracking"],
    estimate: `${usd(store.total)}, about ${store.weeks} weeks`,
    challenge:
      "A potter makes a handful of shapes in many glazes. If every combination is its own product, shoppers scroll past the same cup nine times, and the stock numbers are hard to keep straight.",
    solution:
      "Each shape has one page, and the glaze is a choice on that page. The picture, the price, and the stock change with it. The cart shows which glaze was picked, and shipping is added before anyone reaches the payment button.",
    content: list([
      "A home page that works like a shelf, with every shape in view at once",
      "One product page per shape, with a picture for every glaze",
      "A cart and checkout that don’t ask for an account",
      "Stock counted per glaze, so nobody can order a vase that’s sold out",
      "An admin where the owner can add shapes, glazes, and prices",
    ]),
  },
  {
    _id: "ridgewren-hike-booking",
    sample: true,
    title: "Ridgewren: booking for guided sunrise hikes",
    description:
      "Visitors see the route, the timing, and the free places on one screen, and can book without sending a message first.",
    category: "Travel and booking",
    image: "/portfolio/ridgewren.webp",
    gallery: ["/portfolio/ridgewren-phone.webp"],
    tags: ["Next.js", "Booking calendar", "Card payments", "Text reminders"],
    estimate: developmentEstimate,
    challenge:
      "People who are thinking about a hike ask the same things: how hard is it, when do we start, is there room for us? When the answers are spread over three pages and an email, many never book.",
    solution:
      "The calendar sits next to the headline and only offers days that still have room. Under it, the whole morning is drawn as the climb itself, with a time at every stop. The button always says the day and the full price.",
    content: list([
      "A calendar that shows open days and the places left on each",
      "A height profile with start, shelter, summit, and return times",
      "Booking and payment in one step, for up to eight people",
      "A text message the evening before, with a free change if the weather turns",
      "A list for guides of who’s coming and how to reach them",
    ]),
  },
  {
    _id: "parcelwick-delivery-planner",
    sample: true,
    title: "Parcelwick: route planning for a small delivery team",
    description:
      "One screen for the office and one for the driver. Both show the same stops in the same order, so nobody has to phone to ask.",
    category: "Web app",
    image: "/portfolio/parcelwick.webp",
    gallery: ["/portfolio/parcelwick-phone.webp"],
    tags: ["React", "Node.js", "Live map", "Phone friendly"],
    estimate: developmentEstimate,
    challenge:
      "A business with four vans often plans its day on paper or in a spreadsheet. One late order changes everything, and the drivers find out by phone while they’re on the road.",
    solution:
      "The office sees every van on a map, with the same day as a timeline below it. A new order can be placed on the van that has room for it. Drivers get one stop at a time on their phone, with the note they need at the door and one large button.",
    content: list([
      "A map and a timeline that use the same color for each van",
      "A suggestion for which van should take a late order",
      "A driver view with large buttons that work with gloves on",
      "Notes for each stop, such as which door to use and who to ask for",
      "Arrival times that update as deliveries are finished",
    ]),
  },
];
