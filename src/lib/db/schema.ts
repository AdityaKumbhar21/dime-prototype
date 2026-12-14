import {
  bigserial,
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const quizResults = pgTable(
  "quiz_results",
  {
    id: text("id").primaryKey(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    answers: jsonb("answers").$type<Record<string, string>>().notNull(),
    total: integer("total").notNull(),
    safety: integer("safety").notNull(),
    stability: integer("stability").notNull(),
    freedom: integer("freedom").notNull(),
    band: text("band").notNull(),
    actionIds: text("action_ids").array().notNull(),
    age: text("age").notNull(),
    lifeStage: text("life_stage").notNull(),
    work: text("work").notNull(),
    income: text("income").notNull(),
    source: text("source"),
    sessionId: text("session_id"),
    isSample: boolean("is_sample").notNull().default(false),
  },
  (t) => [
    index("quiz_results_created_idx").on(t.createdAt),
    index("quiz_results_band_idx").on(t.band),
    index("quiz_results_income_idx").on(t.income),
  ],
);

export const leads = pgTable(
  "leads",
  {
    id: text("id").primaryKey(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    resultId: text("result_id")
      .notNull()
      .references(() => quizResults.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    contact: text("contact").notNull(),
    contactType: text("contact_type").notNull(), // "whatsapp" | "email"
    consent: boolean("consent").notNull(),
    consentText: text("consent_text").notNull(),
    interest: text("interest").notNull(), // "newsletter" | "course" | "one_on_one"
    isSample: boolean("is_sample").notNull().default(false),
  },
  (t) => [
    uniqueIndex("leads_result_id_uq").on(t.resultId),
    index("leads_created_idx").on(t.createdAt),
  ],
);

export const events = pgTable(
  "events",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    sessionId: text("session_id"),
    name: text("name").notNull(),
    props: jsonb("props").$type<Record<string, string | number | boolean | null>>(),
    source: text("source"),
    isSample: boolean("is_sample").notNull().default(false),
  },
  (t) => [
    index("events_name_created_idx").on(t.name, t.createdAt),
    index("events_session_idx").on(t.sessionId),
  ],
);

export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
});

export type QuizResultRow = typeof quizResults.$inferSelect;
export type LeadRow = typeof leads.$inferSelect;
