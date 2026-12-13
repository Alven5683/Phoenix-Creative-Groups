export const site = {
  name: "Phoenix Creative Group",
  email: "phoenixtechgroup1998@gmail.com",
  whatsapp: "https://wa.me/9327230398?text=Hello",
  address: "215 Sundrop Ct, Eureka, MO 63025, United States",
  legal: "Phoenix Creative Group is a registered U.S. LLC, EIN 39-3674390.",
  social: {
    x: "https://x.com/Phoenixtech5683",
    github: "https://github.com/Alven5683",
    linkedin: "https://www.linkedin.com/company/phoenix-tech-group-1/",
  },
} as const;

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/blog", label: "Blog" },
  { href: "/website-cost-calculator", label: "Cost calculator" },
  { href: "/contact", label: "Contact" },
  { href: "/feedback", label: "Feedback" },
] as const;
