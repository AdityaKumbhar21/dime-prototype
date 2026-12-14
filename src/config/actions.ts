import type { Pillar } from "./questions";

export type Answers = Readonly<Record<string, string>>;
export type Tone = "urgent" | "normal" | "gentle" | "positive";

export interface ActionDef {
  id: string;
  pillar: Pillar;
  /** 1 = most important. Used after the gating rule. */
  priority: 1 | 2 | 3;
  tone: Tone;
  /** `keep_*` actions are only used to fill empty slots. */
  filler?: boolean;
  trigger: (a: Answers) => boolean;
  title: string;
  why: string;
  firstStep: string;
  /** Key into config/content.ts for the guide link. */
  contentKey: string;
}

const is = (a: Answers, q: string, ...vals: string[]) => vals.includes(a[q] ?? "");

/**
 * General categories only. No named stocks, funds, insurers, cards or other products.
 * Array order is the final tie-break.
 */
export const ACTIONS: readonly ActionDef[] = [
  // ---- Safety ----
  {
    id: "ef_start",
    pillar: "safety",
    priority: 1,
    tone: "urgent",
    trigger: (a) => is(a, "efMonths", "ef_0", "ef_lt1"),
    title: "Start a 1-month emergency buffer",
    why: "A small cushion keeps one bad month from becoming a debt problem.",
    firstStep: "Set aside one month of basic expenses in a separate savings account.",
    contentKey: "emergency_fund",
  },
  {
    id: "health_own",
    pillar: "safety",
    priority: 1,
    tone: "urgent",
    trigger: (a) => !is(a, "health", "personal"),
    title: "Get your own health cover",
    why: "Work cover can end with a job, and a hospital bill can wipe out savings.",
    firstStep: "Compare personal or family health cover types and note the cover amount you'd want.",
    contentKey: "health_insurance",
  },
  {
    id: "term_get",
    pillar: "safety",
    priority: 1,
    tone: "urgent",
    trigger: (a) => is(a, "dependents", "yes") && is(a, "term", "no"),
    title: "Protect your dependents with term insurance",
    why: "If you earn for others, pure life cover keeps their plans on track without you.",
    firstStep: "Work out how many years of income your dependents would need covered.",
    contentKey: "term_insurance",
  },
  {
    id: "ef_grow",
    pillar: "safety",
    priority: 2,
    tone: "normal",
    trigger: (a) => is(a, "efMonths", "ef_1_3"),
    title: "Grow your emergency fund to 6 months",
    why: "Six months of cover gives you time to recover from a job loss or a big expense.",
    firstStep: "Add a fixed amount to your emergency fund on salary day.",
    contentKey: "emergency_fund",
  },
  {
    id: "ef_top_up",
    pillar: "safety",
    priority: 3,
    tone: "gentle",
    trigger: (a) => is(a, "efMonths", "ef_3_6"),
    title: "Top up towards 6 months when you can",
    why: "You're already past the danger zone. A few more months of cover makes you even more resilient.",
    firstStep: "Check your monthly expenses and see how far you are from six months.",
    contentKey: "emergency_fund",
  },

  // ---- Stability ----
  {
    id: "debt_costly",
    pillar: "stability",
    priority: 1,
    tone: "urgent",
    trigger: (a) => is(a, "costlyDebt", "yes"),
    title: "Clear high-interest debt first",
    why: "Interest on small loans and card balances often outruns anything you could earn by saving.",
    firstStep: "List each debt with its interest rate and pay extra towards the highest rate.",
    contentKey: "debt",
  },
  {
    id: "card_full",
    pillar: "stability",
    priority: 1,
    tone: "urgent",
    trigger: (a) => is(a, "card", "minimum", "carry"),
    title: "Switch to paying your card bill in full",
    why: "Paying only the minimum lets interest build up fast.",
    firstStep: "Turn on auto-pay for the full statement amount.",
    contentKey: "credit_cards",
  },
  {
    id: "emi_cap",
    pillar: "stability",
    priority: 2,
    tone: "normal",
    trigger: (a) => is(a, "emiShare", "35_50", "gt50"),
    title: "Pause new EMIs until they're under 30%",
    why: "When EMIs take a big slice of income, there's little room left for surprises.",
    firstStep: "Add up all your EMIs and divide by your monthly take-home.",
    contentKey: "emi",
  },

  // ---- Freedom ----
  {
    id: "save_rate",
    pillar: "freedom",
    priority: 1,
    tone: "normal",
    trigger: (a) => is(a, "saveRate", "lt5", "5_10", "10_20"),
    title: "Raise savings by 5% this month",
    why: "Small, steady increases add up more than occasional big pushes.",
    firstStep: "Move 5% of this month's income to savings as soon as it arrives.",
    contentKey: "saving_habit",
  },
  {
    id: "sip_auto",
    pillar: "freedom",
    priority: 2,
    tone: "normal",
    trigger: (a) => !is(a, "invest", "sip"),
    title: "Automate a monthly SIP on salary day",
    why: "Automation removes the need for willpower and builds the habit.",
    firstStep: "Pick a fixed monthly amount and schedule it for the day after payday.",
    contentKey: "sip_basics",
  },
  {
    id: "goal_set",
    pillar: "freedom",
    priority: 3,
    tone: "gentle",
    trigger: (a) => !is(a, "goal", "written"),
    title: "Write one goal with an amount and a date",
    why: "A goal with numbers turns a vague wish into a plan.",
    firstStep: "Write one goal, what it costs and when you want it, on a note you'll see daily.",
    contentKey: "goal_setting",
  },

  // ---- Fillers ("keep it up"), one per pillar ----
  {
    id: "keep_safety",
    pillar: "safety",
    priority: 3,
    tone: "positive",
    filler: true,
    trigger: () => false,
    title: "Keep your safety net strong",
    why: "Your cushion and cover look good. Reviewing them each year keeps them in step with your life.",
    firstStep: "Set a yearly reminder to check your cover amounts and emergency fund.",
    contentKey: "safety_review",
  },
  {
    id: "keep_stability",
    pillar: "stability",
    priority: 3,
    tone: "positive",
    filler: true,
    trigger: () => false,
    title: "Keep your debt under control",
    why: "Low debt and clean card habits give you room to grow.",
    firstStep: "Check once a quarter that your EMIs stay under a third of your income.",
    contentKey: "stability_review",
  },
  {
    id: "keep_freedom",
    pillar: "freedom",
    priority: 3,
    tone: "positive",
    filler: true,
    trigger: () => false,
    title: "Keep your savings habit going",
    why: "Consistent saving and investing is what builds long-term freedom.",
    firstStep: "Review your goals once a year and nudge your monthly amount up with each raise.",
    contentKey: "freedom_review",
  },
];

export const ACTION_BY_ID: ReadonlyMap<string, ActionDef> = new Map(
  ACTIONS.map((a) => [a.id, a]),
);
