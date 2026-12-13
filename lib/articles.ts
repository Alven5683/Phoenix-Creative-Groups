import { designs, estimate, features, pageRanges, usd, websiteTypes } from "@/lib/estimate";
import { site } from "@/lib/site";
import type { BlogPostDetail } from "@/lib/types";

/**
 * Articles that come with the site. They're shown together with the posts written in the admin. A post there with the
 * same slug replaces the one here. Prices are taken from the cost calculator, so the two always agree.
 */

type Article = {
  slug: string;
  title: string;
  category: "Planning" | "Design" | "SEO and speed";
  excerpt: string;
  seoDescription: string;
  published: string;
  content: string;
};

const row = (cells: string[], tag: "td" | "th" = "td") => `<tr>${cells.map((cell) => `<${tag}>${cell}</${tag}>`).join("")}</tr>`;
const table = (head: string[], rows: string[][]) =>
  `<table><thead>${row(head, "th")}</thead><tbody>${rows.map((cells) => row(cells)).join("")}</tbody></table>`;

const feature = (key: string) => features.find((item) => item.key === key)!;
const customDesign = designs.find((item) => item.key === "custom")!;
const example = estimate({ type: "business", pages: "6-10", design: "custom", features: ["cms", "content"] });

const articles: Article[] = [
  {
    slug: "what-a-website-costs",
    title: "What a website costs, and what moves the price",
    category: "Planning",
    excerpt:
      "The type of site sets the starting price. Pages, design, and content decide the rest. Here’s how to work out a realistic figure before you talk to anyone.",
    seoDescription:
      "See what goes into a website estimate: site type, page count, design, features, and content, with real starting prices and a worked example.",
    published: "2026-12-13T09:05:00Z",
    content: `
<p>Ask five agencies for a website price and you’ll get five different numbers. That isn’t always because one of them is expensive. Often each one has pictured a different website.</p>
<p>This article shows what goes into our own estimates. The prices are the same ones our <a href="/website-cost-calculator">cost calculator</a> uses, so you can arrive at a realistic figure before you talk to anyone.</p>
<h2>Start with the type of site</h2>
<p>The type of site sets the starting price, because it decides how much has to work behind the pages.</p>
${table(
  ["Type of site", "What it’s for", "Starts at"],
  [...websiteTypes].sort((a, b) => a.price - b.price).map(({ label, detail, price }) => [label, detail, usd(price)]),
)}
<p>If you’re between two types, pick by what a visitor should be able to do. If they need to read and get in touch, you don’t need a store. If they need to pay on the site, you do.</p>
<h2>Then count the pages</h2>
<p>More pages means more to design, fill, and check on every screen size. We price pages in ranges:</p>
<ul>
${pageRanges.map(({ label, price }) => `<li>${label}: ${price ? `add ${usd(price)}` : "included"}</li>`).join("\n")}
</ul>
<p>Before you add a page, ask what a visitor would come to it for. Two thin pages are usually better as one good one, and it can keep you in the smaller range.</p>
<h2>Decide how much design you need</h2>
<p>A template starts from a layout that already works and puts it in your colors. A custom design starts from your brand and your content, and adds ${usd(customDesign.price)}. Neither is the “proper” choice. We’ve written separately about <a href="/blog/template-or-custom-design">how to choose between them</a>.</p>
<h2>Content is the cost people forget</h2>
<p>Someone has to write the words, choose the photos, and check the facts. A site can be designed and built on time and still sit unfinished because nobody has written the About page.</p>
<p>You can do it yourself, which costs time, or hand it over, which costs ${usd(feature("content").price)} a page with us. Both are fine. What causes trouble is not deciding.</p>
<h2>A worked example</h2>
<p>Say you run a local service business. You want ten pages, a design of your own, a way to edit the site yourself, and help with the writing.</p>
${table(["Part", "Price"], [...example.lines.map(({ label, price }) => [label, usd(price)]), ["<strong>Total</strong>", `<strong>${usd(example.total)}</strong>`]])}
<p>The calculator suggests about ${example.weeks} weeks for a site of that size. Take the custom design and the writing out and the same site is ${usd(example.total - customDesign.price - feature("content").price * 10)}.</p>
<h2>What you’ll pay after launch</h2>
<p>A website also has running costs. Ask about these before you sign anything:</p>
<ul>
<li>The domain name, which is renewed every year.</li>
<li>Hosting, which is usually paid monthly or yearly.</li>
<li>Any paid tools the site depends on, such as email sending or booking.</li>
<li>Updates and fixes, either by the hour or as a monthly arrangement.</li>
</ul>
<h2>How to keep the price down</h2>
<ul>
<li>Launch with the pages you need now and add the rest later.</li>
<li>Have your logo, photos, and text ready before the build starts.</li>
<li>Choose one person to approve the work, so it isn’t changed twice.</li>
<li>Write down what’s included. A <a href="/blog/how-to-write-a-website-brief">one-page brief</a> is enough.</li>
</ul>
<p>When you’re ready, <a href="/website-cost-calculator">try the calculator</a>. It takes about a minute, and you can send us the result if you’d like a firm quote.</p>`,
  },
  {
    slug: "how-to-write-a-website-brief",
    title: "How to write a website brief that fits on one page",
    category: "Planning",
    excerpt:
      "A good brief gets you comparable quotes and fewer surprises. You can write one in under an hour by answering six questions.",
    seoDescription:
      "A simple way to write a one-page website brief: six questions to answer, a template you can copy, and what to leave out.",
    published: "2026-12-13T09:04:00Z",
    content: `
<p>A brief is a short description of what you want and why. It does two jobs. It makes sure every company you ask is pricing the same website, and it gives you something to point at when the project starts to drift.</p>
<p>It doesn’t need to be long or technical. One page that answers these six questions is better than ten pages that don’t.</p>
<h2>1. What do you do, and who for?</h2>
<p>Write two or three sentences, the way you’d explain it to someone at a party. “We repair commercial ovens for restaurants in St. Louis” tells a designer far more than “We deliver best-in-class service solutions.”</p>
<h2>2. What’s the one thing the site should get people to do?</h2>
<p>Call you, book a visit, ask for a quote, buy something. Choose one. Other actions can still be there, but the main one decides what goes at the top of every page.</p>
<h2>3. Which pages do you need?</h2>
<p>Make a list and add a few words about the purpose of each. If you can’t say what a page is for, leave it out for now. It’s much easier to add a page later than to keep a weak one up to date.</p>
<h2>4. What do you already have?</h2>
<p>List what exists: a domain name, a logo, photos, written text, an older site, a booking or payment system you want to keep. Say who has the passwords. Finding the login for a domain can take longer than building the home page.</p>
<h2>5. Which sites do you like, and why?</h2>
<p>Three examples are plenty. The reason matters more than the link. “I could find the price in five seconds” is useful. “It looks modern” isn’t, because everyone pictures something different.</p>
<p>Add one site you dislike too. It often says more.</p>
<h2>6. What are your budget and your date?</h2>
<p>Many people leave the budget out so they don’t weaken their position. What usually happens is that they get proposals for a site they’d never buy. A range is enough: it tells the other side whether to suggest a simple version or a full one. If you don’t know what’s realistic, our <a href="/website-cost-calculator">cost calculator</a> will give you a starting point.</p>
<p>For the date, say whether something depends on it. “Before our trade show on May 4” is a real deadline. “As soon as possible” isn’t.</p>
<h2>A template you can copy</h2>
<ul>
<li>We are [business], and we help [customers] with [what you do].</li>
<li>The site should get visitors to [main action].</li>
<li>We need these pages: [list, with a purpose for each].</li>
<li>We already have [logo, photos, text, domain, systems].</li>
<li>We like [site] because [reason]. We don’t like [site] because [reason].</li>
<li>Our budget is between [amount] and [amount]. We need to launch by [date] because [reason].</li>
<li>[Name] makes the final decisions and can be reached at [email].</li>
</ul>
<h2>What to leave out</h2>
<p>You don’t need to choose the technology, describe every animation, or specify button colors. Describe the result you need and let the people you hire suggest how to get there. If they can’t explain their suggestion in plain words, that’s worth knowing too.</p>
<p>Already have a brief? <a href="/contact">Send it to us</a>. Most replies go out within one business day.</p>`,
  },
  {
    slug: "template-or-custom-design",
    title: "Template or custom design: how to choose",
    category: "Design",
    excerpt:
      "A template isn’t a compromise and a custom design isn’t a luxury. The right one depends on how unusual your content is and how long the site has to last.",
    seoDescription:
      "When a website template is enough, when a custom design pays off, and the questions that help you decide between the two.",
    published: "2026-12-13T09:03:00Z",
    content: `
<p>This is usually the first real decision in a website project, and it’s often made for the wrong reason. People choose custom because it sounds better, or a template because it’s cheaper, and find out halfway through what they needed.</p>
<h2>What the two words mean</h2>
<p>With a template, the layout already exists. You choose it, and we put in your colors, your logo, your photos, and your text. The structure has been tested on many sites, so there are few surprises.</p>
<p>With a custom design, the layout is drawn around your content. We start from what your visitors need to find and work outward. It takes longer, and with us it adds ${usd(customDesign.price)} to the price.</p>
<h2>A template is the better choice when</h2>
<ul>
<li>You need to be online soon.</li>
<li>Your pages are the usual ones: home, services, about, contact.</li>
<li>You’re testing a new business and may change direction.</li>
<li>You don’t have much content yet. A simple layout hides gaps well.</li>
</ul>
<h2>Custom is the better choice when</h2>
<ul>
<li>You offer something people need explained before they buy.</li>
<li>Your visitors compare you side by side with competitors who look alike.</li>
<li>You have strong material, such as good photography or real project results, and want to build the pages around it.</li>
<li>Visitors have a task to do, such as configuring a product or finding the right branch.</li>
</ul>
<h2>Put your content in first</h2>
<p>Here’s a quick test. Take the template you like and replace its example text with yours. Use your real headline, your real service names, and photos you own.</p>
<p>Templates are shown at their best, with short headlines and beautiful pictures. If it still looks good with your content, use it. If your service names break onto three lines and you only have two usable photos, the layout was designed for someone else.</p>
<h2>There’s a middle way</h2>
<p>You can start with a template and design only the pages that carry the most weight. For many businesses that’s the home page and one service page. The rest can keep a standard layout, because nobody needs an original privacy policy.</p>
<p>It works the other way around too. A custom design can be built as a set of parts, so that new pages are put together from pieces that already exist.</p>
<h2>Questions to ask before you decide</h2>
<ol>
<li>Can I change the text and pictures myself afterwards?</li>
<li>Who owns the design and the code when we’re done?</li>
<li>What happens if I want to add a page that doesn’t fit the layout?</li>
<li>Will it work on a phone with my longest headline?</li>
</ol>
<p>The answers matter more than the label. A template you can edit beats a custom design you can’t.</p>
<p>If you’d like a second opinion, <a href="/contact">tell us what you’re planning</a>. You can also compare both prices in the <a href="/website-cost-calculator">cost calculator</a>.</p>`,
  },
  {
    slug: "fix-your-contact-form",
    title: "Nine fixes for a contact form nobody fills in",
    category: "Design",
    excerpt:
      "Someone who reaches your contact form already wants to talk. These small changes stop the form from getting in the way.",
    seoDescription:
      "Nine practical ways to get more people to finish your contact form, from asking for less to checking that messages really arrive.",
    published: "2026-12-13T09:02:00Z",
    content: `
<p>A person who opens your contact page has already done the hard part. They found you, read enough to be interested, and decided to get in touch. If they leave now, it’s often the form’s fault.</p>
<p>All of these can be fixed in an afternoon.</p>
<h2>1. Ask for less</h2>
<p>For each field, ask what you’d do differently with the answer. If the answer is “nothing until we’ve talked,” remove it. A name, an email address, and a message are enough to start a conversation.</p>
<h2>2. Say why you need the awkward ones</h2>
<p>Phone numbers and budgets make people hesitate. If you do need them, add a few words: “So we can call you back” or “Helps us suggest the right option.” If you don’t, mark them as optional.</p>
<h2>3. Keep labels outside the fields</h2>
<p>A label inside the box disappears as soon as someone starts typing. If they’re interrupted, they have to delete their answer to see the question. Put the label above the field and leave it there.</p>
<h2>4. Bring up the right keyboard</h2>
<p>On a phone, an email field should show the @ key and a phone field should show numbers. That’s one small setting per field. Another lets the browser fill in a name and address it already knows. Ask whoever built your site for the correct input types and autocomplete attributes.</p>
<h2>5. Explain mistakes where they happen</h2>
<p>“Something went wrong” at the top of the page is no help. Put the message next to the field and say what to do: “Enter an email address like name@example.com.” And never empty the form because one answer was wrong.</p>
<h2>6. Say what the button does</h2>
<p>“Submit” is what the computer does. “Send message” or “Ask for a quote” is what the person wants.</p>
<h2>7. Tell people what happens next</h2>
<p>After sending, show a clear confirmation. Say when you’ll reply and how. A message that vanishes without a trace makes people send it twice, or call a competitor to be safe.</p>
<h2>8. Offer another way</h2>
<p>Some people won’t use a form, and some forms fail. Show your email address or phone number beside it, as text that can be copied.</p>
<h2>9. Check that the messages arrive</h2>
<p>This is the one that hurts. A form can look perfect while its messages land in a spam folder or go to a former colleague. Send yourself a test once a month, from a phone, with an address outside your company.</p>
<h2>Where to begin</h2>
<p>Start with number nine, because nothing else matters if it fails. Then fill in your own form on a phone with one hand. Whatever annoys you is what annoys your customers.</p>
<p>Want someone to look at the whole path, from first visit to message sent? That’s what our <a href="/services/conversion-optimization">conversion optimization</a> work is for.</p>`,
  },
  {
    slug: "seo-for-a-new-website",
    title: "SEO for a new website: your first four weeks",
    category: "SEO and speed",
    excerpt:
      "You don’t need a big budget to be found. You need pages search engines can read, one clear page per topic, and some patience.",
    seoDescription:
      "A four-week SEO plan for a new business website: get indexed, give each topic a page, set up your local listing, and measure what happens.",
    published: "2026-12-13T09:01:00Z",
    content: `
<p>Search engine optimization has a reputation for secret tricks. For a new site it’s mostly housekeeping: let search engines in, give them something clear to read, and fix what’s in the way. Here’s a plan for the first month.</p>
<h2>Week 1: make sure you can be found at all</h2>
<ul>
<li>Set up <a href="https://search.google.com/search-console/about" rel="noopener">Google Search Console</a>. It’s free, and it shows your site the way Google sees it.</li>
<li>Check that pages aren’t blocked. While a site is being built it’s often hidden from search engines on purpose, and sometimes nobody switches that off at launch.</li>
<li>Submit a sitemap. This is a list of your pages that most website systems create for you.</li>
<li>Choose one address. People should end up in the same place with or without “www,” and always on https.</li>
</ul>
<h2>Week 2: give every topic its own page</h2>
<p>Search engines send people to pages, not to companies. If you offer three services and describe all of them on one page, that page has to compete for three different searches.</p>
<p>Write one page for each thing a customer might look for. Use the words they’d use. If customers say “oven repair,” don’t call it “thermal appliance maintenance.”</p>
<p>Then give each page a title that says what it is, with your location if you work locally. The title is often the first thing people read about you in the results. “Commercial oven repair in St. Louis” is better than “Services.”</p>
<h2>Week 3: cover the basics of local search</h2>
<p>If customers come to you, or you go to them, create a <a href="https://www.google.com/business/" rel="noopener">Google Business Profile</a>. Add your opening hours, the area you serve, and real photos.</p>
<p>Use the same name, address, and phone number everywhere: on your site, in your profile, and in any directories that list you. Then ask recent customers for an honest review. Don’t offer anything in return, because Google doesn’t allow it.</p>
<h2>Week 4: look at what happened</h2>
<p>Open the performance report in Search Console. It shows which searches your pages appeared for and which ones people clicked. With a new site the numbers will be small. Look for two things:</p>
<ul>
<li>Searches you appear for but have no proper page about. That’s your next page.</li>
<li>Pages that are seen often and rarely clicked. Their titles need work.</li>
</ul>
<h2>What you can ignore</h2>
<ul>
<li>The “keywords” tag. Google doesn’t use it for ranking.</li>
<li>Repeating a phrase a set number of times. Write for the reader.</li>
<li>Offers to sell you links. Buying links to improve your ranking is against Google’s rules.</li>
<li>Anyone who guarantees first place. Nobody outside the search engine can.</li>
</ul>
<h2>How long it takes</h2>
<p>Some changes show up within days. Others take months. A new site has no history, so it’s normal for the first weeks to be quiet. Publish something useful regularly, keep the site <a href="/blog/why-your-website-is-slow">fast</a>, and compare one month with the last instead of checking every morning.</p>
<p>If you’d rather hand it over, our <a href="/services/seo-growth-systems">SEO and growth</a> service starts with an audit of what’s already there.</p>`,
  },
  {
    slug: "why-your-website-is-slow",
    title: "Why your website is slow, and what to fix first",
    category: "SEO and speed",
    excerpt:
      "Most slow sites are slow for the same few reasons. Measure first, then start with the pictures.",
    seoDescription:
      "Find out why your website loads slowly. How to measure it, what good scores look like, and which fixes to make first.",
    published: "2026-12-13T09:00:00Z",
    content: `
<p>A slow page costs you twice. Visitors leave before they’ve seen anything, and search engines take page experience into account when they rank results. The good news is that most slow sites are slow for the same few reasons.</p>
<h2>Measure before you change anything</h2>
<p>Put your address into <a href="https://pagespeed.web.dev/" rel="noopener">PageSpeed Insights</a>, Google’s free test, and look at the mobile result first. If your site has enough visitors, the top of the report shows what real people experienced. That part matters more than the score below it, which comes from a single simulated visit.</p>
<p>Google looks at three measurements, called Core Web Vitals:</p>
${table(
  ["Measurement", "What it means", "Good"],
  [
    ["Largest Contentful Paint", "How soon the main content is visible", "2.5 seconds or less"],
    ["Interaction to Next Paint", "How quickly the page reacts to a tap or click", "200 milliseconds or less"],
    ["Cumulative Layout Shift", "How much the page jumps around", "0.1 or less"],
  ],
)}
<h2>1. Pictures that are far too big</h2>
<p>Start here. A photo straight from a phone can be several megabytes and four thousand pixels wide, shown in a space a tenth of that size.</p>
<ul>
<li>Resize pictures to the largest size they’re shown at.</li>
<li>Save them in a modern format such as WebP or AVIF.</li>
<li>Load pictures further down the page only when someone scrolls to them.</li>
<li>Don’t delay the main picture at the top. That’s the one people are waiting for.</li>
</ul>
<h2>2. Too many extras</h2>
<p>Chat windows, trackers, pop-ups, social feeds, and video players each bring code of their own, and it has to run on the visitor’s phone. Make a list of everything that’s been added. For each item, ask who used it in the past month. Remove the ones nobody can answer for.</p>
<h2>3. Fonts</h2>
<p>Every font weight is another file. Two or three are enough for most sites. Make sure text is shown right away in a standard font while yours is loading, so nobody looks at an empty page.</p>
<h2>4. A slow first answer</h2>
<p>If nothing happens for a second after someone clicks, the server may be the cause. Cheap shared hosting, an overloaded database, or a page that’s rebuilt on every visit can all do this. Storing a finished copy of each page, called caching, often solves it without moving to another host.</p>
<h2>5. A page that jumps</h2>
<p>You’re about to tap a link, a banner loads, and you hit something else. It happens when the browser doesn’t know how much room to keep. Give every picture, video, and banner a fixed size in the code.</p>
<h2>In what order?</h2>
<ol>
<li>Resize and convert the pictures on your most visited page.</li>
<li>Remove extras you don’t use.</li>
<li>Measure again.</li>
<li>Only then look at hosting and code.</li>
</ol>
<p>Change one thing at a time and test after each, so you know what helped. The report based on real visitors covers the last 28 days, so give it a few weeks to catch up.</p>
<p>Stuck after the first two? <a href="/contact">Send us the address</a> and tell us what feels slow. You can also read more about our <a href="/services/custom-web-development">web development</a> work.</p>`,
  },
];

const minutes = (html: string) => Math.max(1, Math.round(html.replace(/<[^>]+>/g, " ").split(/\s+/).length / 220));

export const isBuiltIn = (post: BlogPostDetail) => builtInPosts.includes(post);

export const builtInPosts: BlogPostDetail[] = articles.map(({ slug, category, published, ...article }) => ({
  ...article,
  _id: `article-${slug}`,
  slug,
  image: `/articles/${slug}.svg`,
  category: { _id: `category-${category}`, name: category },
  author: { _id: "team", name: site.name },
  readTime: `${minutes(article.content)} min read`,
  createdAt: published,
  status: "published",
}));
