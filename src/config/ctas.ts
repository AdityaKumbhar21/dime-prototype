/** TODO: replace the `#` URLs with real destinations. */
export type Interest = "newsletter" | "course" | "one_on_one";

export interface Cta {
  id: Interest;
  label: string;
  description: string;
  href: string;
}

export const CTAS: readonly Cta[] = [
  {
    id: "newsletter",
    label: "Join the newsletter",
    description: "Short money lessons in your inbox.",
    href: "#",
  },
  {
    id: "course",
    label: "Explore the course",
    description: "Learn the basics step by step.",
    href: "#",
  },
  {
    id: "one_on_one",
    label: "Book a 1:1 call",
    description: "Talk through your plan with a person.",
    href: "#",
  },
];

export const INTERESTS = CTAS.map((c) => c.id) as [Interest, ...Interest[]];
