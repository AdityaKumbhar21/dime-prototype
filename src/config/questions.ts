/**
 * All quiz questions, options and points. A non-developer can change labels and
 * weights here. Option ids are stable slugs that get stored, so don't rename them
 * once real data exists; labels are free to change.
 */
export type Pillar = "safety" | "stability" | "freedom";

export interface QuizOption {
  id: string;
  label: string;
  /** Points for scored questions. Profile questions use 0. */
  points: number;
}

/** When the answer to `question` equals `equals`, skip this question and award `awardPoints`. */
export interface SkipRule {
  question: string;
  equals: string;
  awardPoints: number;
}

export interface QuizQuestion {
  id: string;
  /** `profile` questions are unscored and used only for segmentation. */
  pillar: Pillar | "profile";
  text: string;
  options: readonly QuizOption[];
  skip?: SkipRule;
}

const profile = (id: string, text: string, options: [string, string][]): QuizQuestion => ({
  id,
  pillar: "profile",
  text,
  options: options.map(([oid, label]) => ({ id: oid, label, points: 0 })),
});

const scored = (
  id: string,
  pillar: Pillar,
  text: string,
  options: [string, string, number][],
  skip?: SkipRule,
): QuizQuestion => ({
  id,
  pillar,
  text,
  options: options.map(([oid, label, points]) => ({ id: oid, label, points })),
  skip,
});

export const QUESTIONS: readonly QuizQuestion[] = [
  // ---- Profile (unscored) ----
  profile("age", "Your age group?", [
    ["a18_24", "18–24"],
    ["a25_34", "25–34"],
    ["a35_44", "35–44"],
    ["a45p", "45+"],
  ]),
  profile("lifeStage", "Which fits you?", [
    ["single", "Single"],
    ["married", "Married"],
    ["married_kids", "Married + kids"],
  ]),
  profile("dependents", "Does anyone depend on your income?", [
    ["yes", "Yes"],
    ["no", "No"],
  ]),
  profile("work", "How do you earn?", [
    ["salaried_private", "Salaried (private)"],
    ["salaried_govt", "Salaried (govt)"],
    ["self_employed", "Self-employed / business"],
    ["student", "Student"],
  ]),
  profile("income", "Monthly take-home?", [
    ["lt25k", "Under ₹25k"],
    ["25_50k", "₹25k–50k"],
    ["50k_1l", "₹50k–1L"],
    ["1l_2l", "₹1L–2L"],
    ["2lp", "₹2L+"],
  ]),

  // ---- SAFETY (max 40) ----
  scored(
    "efMonths",
    "safety",
    "If income stopped today, how many months could your savings cover expenses?",
    [
      ["ef_0", "0 months", 0],
      ["ef_lt1", "Under 1 month", 3],
      ["ef_1_3", "1–3 months", 8],
      ["ef_3_6", "3–6 months", 14],
      ["ef_6p", "6+ months", 20],
    ],
  ),
  scored("health", "safety", "Do you have health insurance?", [
    ["none", "None", 0],
    ["employer", "Only my employer's", 6],
    ["personal", "Personal or family cover", 12],
  ]),
  scored(
    "term",
    "safety",
    "Do you have term life insurance?",
    [
      ["yes", "Yes", 8],
      ["no", "No", 0],
    ],
    { question: "dependents", equals: "no", awardPoints: 8 },
  ),

  // ---- STABILITY (max 30) ----
  scored("emiShare", "stability", "What share of your monthly income goes to EMIs?", [
    ["none", "No EMIs", 12],
    ["lt20", "Under 20%", 10],
    ["20_35", "20–35%", 6],
    ["35_50", "35–50%", 2],
    ["gt50", "Over 50%", 0],
  ]),
  scored("card", "stability", "How do you use credit cards?", [
    ["full", "Pay the full bill every month", 10],
    ["none", "I don't use one", 8],
    ["minimum", "Sometimes pay only the minimum", 3],
    ["carry", "Usually carry a balance", 0],
  ]),
  scored(
    "costlyDebt",
    "stability",
    "Any personal loan, app loan, BNPL or card balance you're paying off?",
    [
      ["no", "No", 8],
      ["yes", "Yes", 0],
    ],
  ),

  // ---- FREEDOM (max 30) ----
  scored("saveRate", "freedom", "What % of income do you save or invest each month?", [
    ["lt5", "Under 5%", 0],
    ["5_10", "5–10%", 4],
    ["10_20", "10–20%", 8],
    ["20_30", "20–30%", 11],
    ["30p", "30%+", 12],
  ]),
  scored("invest", "freedom", "How do you invest?", [
    ["sip", "Automatic monthly SIP", 10],
    ["manual", "Manually, now and then", 5],
    ["fd", "Only FD / savings account", 3],
    ["none", "I don't invest yet", 0],
  ]),
  scored("goal", "freedom", "Do you have a money goal with an amount and a date?", [
    ["written", "Yes, written down", 8],
    ["rough", "Roughly", 4],
    ["none", "No", 0],
  ]),
];

export const QUESTION_BY_ID: ReadonlyMap<string, QuizQuestion> = new Map(
  QUESTIONS.map((q) => [q.id, q]),
);
