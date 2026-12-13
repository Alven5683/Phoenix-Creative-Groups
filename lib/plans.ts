export type Plan = {
  name: string;
  monthly: number;
  /** Price per month when paying for a year. */
  yearly: number;
  popular?: boolean;
  features: string[];
};

export const plans: Plan[] = [
  {
    name: "Starter",
    monthly: 300,
    yearly: 250,
    features: ["Up to 10,000 AI requests", "Basic analytics dashboard", "Email support", "API access", "Basic customization"],
  },
  {
    name: "Professional",
    monthly: 1700,
    yearly: 1400,
    popular: true,
    features: [
      "Up to 100,000 AI requests",
      "Advanced analytics",
      "Priority support",
      "Custom integrations",
      "Advanced customization",
      "Team collaboration",
      "White-label options",
    ],
  },
  {
    name: "Enterprise",
    monthly: 4200,
    yearly: 3500,
    features: [
      "Unlimited AI requests",
      "Enterprise analytics",
      "Dedicated support",
      "Custom AI models",
      "Full customization",
      "Advanced security",
      "SLA guarantee",
      "On-premise deployment",
    ],
  },
];
