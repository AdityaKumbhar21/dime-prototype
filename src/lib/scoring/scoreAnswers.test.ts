import { describe, expect, it } from "vitest";
import { ACTION_BY_ID, ACTIONS, type Answers } from "@/config/actions";
import { QUESTIONS } from "@/config/questions";
import { BANDS, PILLAR_MAX } from "@/config/scoring";
import { AnswersSchema, normalisePhone, SubmitLeadSchema } from "@/lib/validation";
import { bandFor, isSkipped, leadPillar, scoreAnswers, selectActions } from "./scoreAnswers";

const PROFILE: Record<string, string> = {
  age: "a25_34",
  lifeStage: "single",
  work: "salaried_private",
  income: "50k_1l",
};

const BEST: Record<string, string> = {
  ...PROFILE,
  dependents: "yes",
  efMonths: "ef_6p",
  health: "personal",
  term: "yes",
  emiShare: "none",
  card: "full",
  costlyDebt: "no",
  saveRate: "30p",
  invest: "sip",
  goal: "written",
};

const WORST: Record<string, string> = {
  ...PROFILE,
  dependents: "yes",
  efMonths: "ef_0",
  health: "none",
  term: "no",
  emiShare: "gt50",
  card: "carry",
  costlyDebt: "yes",
  saveRate: "lt5",
  invest: "none",
  goal: "none",
};

const with_ = (base: Answers, patch: Record<string, string>): Answers => ({ ...base, ...patch });

describe("config integrity", () => {
  it("pillar maxima equal the best achievable points and sum to 100", () => {
    const best = { safety: 0, stability: 0, freedom: 0 };
    for (const q of QUESTIONS) {
      if (q.pillar === "profile") continue;
      best[q.pillar] += Math.max(...q.options.map((o) => o.points));
    }
    expect(best).toEqual(PILLAR_MAX);
    expect(best.safety + best.stability + best.freedom).toBe(100);
  });

  it("bands cover 0–100 with no gaps or overlaps", () => {
    for (let n = 0; n <= 100; n++) {
      expect(BANDS.filter((b) => n >= b.min && n <= b.max)).toHaveLength(1);
    }
  });

  it("every action id is unique", () => {
    expect(new Set(ACTIONS.map((a) => a.id)).size).toBe(ACTIONS.length);
  });
});

describe("totals and bands", () => {
  it("all best answers score 100, band freedom, three keep_* actions", () => {
    const r = scoreAnswers(BEST);
    expect(r.total).toBe(100);
    expect(r.band).toBe("freedom");
    expect(r.actionIds).toHaveLength(3);
    expect(r.actionIds.every((id) => id.startsWith("keep_"))).toBe(true);
  });

  it("all worst answers score 0, band survival", () => {
    const r = scoreAnswers(WORST);
    expect(r.total).toBe(0);
    expect(r.band).toBe("survival");
  });

  it("band edges: 39/40, 59/60, 79/80", () => {
    expect(bandFor(39).id).toBe("survival");
    expect(bandFor(40).id).toBe("stabilising");
    expect(bandFor(59).id).toBe("stabilising");
    expect(bandFor(60).id).toBe("building");
    expect(bandFor(79).id).toBe("building");
    expect(bandFor(80).id).toBe("freedom");
    expect(bandFor(100).id).toBe("freedom");
  });

  it("is deterministic", () => {
    expect(scoreAnswers(WORST)).toEqual(scoreAnswers({ ...WORST }));
  });
});

describe("per-question points", () => {
  // Starting from WORST, switching one question to each option adds exactly that option's points.
  const scored = QUESTIONS.filter((q) => q.pillar !== "profile" && q.id !== "term");
  for (const q of scored) {
    it(`${q.id}: each option adds its configured points`, () => {
      for (const o of q.options) {
        const r = scoreAnswers(with_(WORST, { [q.id]: o.id }));
        expect(r.total).toBe(o.points);
      }
    });
  }

  it("term: yes = 8, no = 0 when dependents = yes", () => {
    expect(scoreAnswers(with_(WORST, { term: "yes" })).pillars.safety).toBe(8);
    expect(scoreAnswers(WORST).pillars.safety).toBe(0);
  });
});

describe("term skip", () => {
  it("dependents = no awards 8 automatically and skips the question", () => {
    const a = with_(WORST, { dependents: "no" });
    const termQ = QUESTIONS.find((q) => q.id === "term")!;
    expect(isSkipped(termQ, a)).toBe(true);
    expect(scoreAnswers(a).pillars.safety).toBe(8);
  });

  it("ignores a stale term answer when dependents = no", () => {
    const a = with_(WORST, { dependents: "no", term: "no" });
    expect(scoreAnswers(a).pillars.safety).toBe(8);
  });

  it("does not trigger term_get when dependents = no", () => {
    const r = scoreAnswers(with_(WORST, { dependents: "no" }));
    expect(r.actionIds).not.toContain("term_get");
  });

  it("dependents = yes and term = no triggers term_get", () => {
    const r = scoreAnswers(with_(BEST, { term: "no" }));
    expect(r.actionIds).toContain("term_get");
  });
});

describe("gating", () => {
  it("Safety < 20 puts a Safety action first, even when Freedom is lower", () => {
    // Safety 14 (< 20), Stability maxed, Freedom 0.
    const a = with_(BEST, {
      efMonths: "ef_3_6",
      health: "none",
      term: "no",
      saveRate: "lt5",
      invest: "none",
      goal: "none",
    });
    const r = scoreAnswers(a);
    expect(r.pillars.safety).toBeLessThan(20);
    expect(r.pillars.freedom).toBeLessThan(r.pillars.safety);
    expect(ACTION_BY_ID.get(r.actionIds[0]!)?.pillar).toBe("safety");
  });

  it("Safety >= 20 and Stability < 15 puts a Stability action first", () => {
    const a = with_(BEST, {
      emiShare: "gt50",
      card: "carry",
      costlyDebt: "yes",
      saveRate: "lt5",
      invest: "none",
      goal: "none",
    });
    const r = scoreAnswers(a);
    expect(r.pillars.safety).toBeGreaterThanOrEqual(20);
    expect(r.pillars.stability).toBeLessThan(15);
    expect(ACTION_BY_ID.get(r.actionIds[0]!)?.pillar).toBe("stability");
  });

  it("no gate hit: the weakest pillar (by % of max) leads", () => {
    // Safety 40/40, Stability 30/30, Freedom weak.
    const a = with_(BEST, { saveRate: "lt5", invest: "none", goal: "none" });
    const r = scoreAnswers(a);
    expect(leadPillar(r.pillars)).toBe("freedom");
    expect(ACTION_BY_ID.get(r.actionIds[0]!)?.pillar).toBe("freedom");
  });

  it("ties break Safety > Stability > Freedom", () => {
    expect(leadPillar({ safety: 40, stability: 22.5, freedom: 22.5 })).toBe("stability");
    expect(leadPillar({ safety: 30, stability: 30, freedom: 30 })).toBe("safety");
  });

  it("lead-pillar actions are ordered by priority", () => {
    // Safety gate hit: ef_start(1), health_own(1), term_get(1) all priority 1, so config order.
    const r = scoreAnswers(WORST);
    expect(r.actionIds).toEqual(["ef_start", "health_own", "term_get"]);
  });
});

describe("action triggers", () => {
  const triggers = (patch: Record<string, string>) => scoreAnswers(with_(BEST, patch)).actionIds;

  it("ef_grow covers 1–3 months", () => {
    expect(triggers({ efMonths: "ef_1_3" })).toContain("ef_grow");
  });

  it("ef_top_up is a gentle nudge for 3–6 months and never outranks an urgent Safety action", () => {
    expect(ACTION_BY_ID.get("ef_top_up")?.tone).toBe("gentle");
    expect(triggers({ efMonths: "ef_3_6" })).toContain("ef_top_up");
    const r = scoreAnswers(with_(BEST, { efMonths: "ef_3_6", health: "none" }));
    expect(r.actionIds.indexOf("health_own")).toBeLessThan(r.actionIds.indexOf("ef_top_up"));
  });

  it("6+ months triggers no emergency fund action", () => {
    const ids = triggers({ efMonths: "ef_6p" });
    expect(ids.some((i) => i.startsWith("ef_"))).toBe(false);
  });

  it("emi_cap triggers at 35–50% and >50%, not at 20–35%", () => {
    expect(triggers({ emiShare: "35_50" })).toContain("emi_cap");
    expect(triggers({ emiShare: "gt50" })).toContain("emi_cap");
    expect(triggers({ emiShare: "20_35" })).not.toContain("emi_cap");
  });

  it("card_full triggers for minimum or carry only", () => {
    expect(triggers({ card: "minimum" })).toContain("card_full");
    expect(triggers({ card: "carry" })).toContain("card_full");
    expect(triggers({ card: "none" })).not.toContain("card_full");
  });

  it("save_rate triggers below 20% only", () => {
    expect(triggers({ saveRate: "10_20" })).toContain("save_rate");
    expect(triggers({ saveRate: "20_30" })).not.toContain("save_rate");
  });
});

describe("selection", () => {
  it("fills with keep_* when fewer than 3 actions trigger, strongest pillar first", () => {
    // Only goal_set triggers; Safety and Stability are 100%, Freedom is lower.
    const a = with_(BEST, { goal: "none" });
    const r = scoreAnswers(a);
    expect(r.actionIds).toEqual(["goal_set", "keep_safety", "keep_stability"]);
  });

  it("returns exactly 3 unique action ids", () => {
    for (const a of [BEST, WORST, with_(BEST, { goal: "rough", invest: "fd" })]) {
      const ids = scoreAnswers(a).actionIds;
      expect(ids).toHaveLength(3);
      expect(new Set(ids).size).toBe(3);
    }
  });

  it("exhaustive: totals stay in range, pillars within max, first action respects the gates", () => {
    const opts = (id: string) => QUESTIONS.find((q) => q.id === id)!.options.map((o) => o.id);
    const ids = ["efMonths", "health", "emiShare", "card", "costlyDebt", "saveRate", "invest", "goal"];
    const combos: Record<string, string>[] = [{}];
    const grow = (key: string, values: string[]) => {
      const next: Record<string, string>[] = [];
      for (const c of combos) for (const v of values) next.push({ ...c, [key]: v });
      combos.length = 0;
      combos.push(...next);
    };
    for (const id of ids) grow(id, opts(id));
    grow("dependentsTerm", ["no|", "yes|yes", "yes|no"]);

    let checked = 0;
    for (const c of combos) {
      const [dep, term] = c.dependentsTerm!.split("|");
      const answers: Record<string, string> = { ...c, dependents: dep! };
      delete answers.dependentsTerm;
      if (term) answers.term = term;
      const r = scoreAnswers(answers);

      expect(r.total).toBeGreaterThanOrEqual(0);
      expect(r.total).toBeLessThanOrEqual(100);
      expect(r.pillars.safety).toBeLessThanOrEqual(PILLAR_MAX.safety);
      expect(r.pillars.stability).toBeLessThanOrEqual(PILLAR_MAX.stability);
      expect(r.pillars.freedom).toBeLessThanOrEqual(PILLAR_MAX.freedom);
      expect(r.actionIds).toHaveLength(3);

      const first = ACTION_BY_ID.get(r.actionIds[0]!)!;
      if (r.pillars.safety < 20) expect(first.pillar).toBe("safety");
      else if (r.pillars.stability < 15) expect(first.pillar).toBe("stability");
      checked++;
    }
    expect(checked).toBe(combos.length);
  });

  it("selectActions is independent of the profile answers", () => {
    const a = scoreAnswers(BEST);
    const b = scoreAnswers(with_(BEST, { age: "a45p", income: "2lp" }));
    expect(b).toEqual(a);
    expect(selectActions(BEST, a.pillars)).toEqual(a.actionIds);
  });
});

describe("validation", () => {
  it("accepts a complete valid answer set", () => {
    expect(AnswersSchema.safeParse(BEST).success).toBe(true);
  });

  it("rejects an unknown question id", () => {
    expect(AnswersSchema.safeParse({ ...BEST, hacker: "x" }).success).toBe(false);
  });

  it("rejects an unknown option id", () => {
    expect(AnswersSchema.safeParse({ ...BEST, efMonths: "ef_999" }).success).toBe(false);
  });

  it("rejects a missing required answer", () => {
    const { goal: _goal, ...rest } = BEST; // eslint-disable-line @typescript-eslint/no-unused-vars
    expect(AnswersSchema.safeParse(rest).success).toBe(false);
  });

  it("requires term when dependents = yes", () => {
    const { term: _term, ...rest } = BEST; // eslint-disable-line @typescript-eslint/no-unused-vars
    expect(AnswersSchema.safeParse(rest).success).toBe(false);
  });

  it("drops term when dependents = no", () => {
    const parsed = AnswersSchema.parse({ ...BEST, dependents: "no", term: "no" });
    expect(parsed.term).toBeUndefined();
  });
});

describe("lead validation", () => {
  const base = {
    resultId: "abcdefghij",
    name: "Asha",
    contactType: "whatsapp" as const,
    contact: "98765 43210",
    interest: "newsletter" as const,
    consent: true as const,
  };

  it("normalises phone numbers to +91", () => {
    expect(normalisePhone("98765 43210")).toBe("+919876543210");
    expect(normalisePhone("+91 98765-43210")).toBe("+919876543210");
    expect(normalisePhone("09876543210")).toBe("+919876543210");
    expect(normalisePhone("1234567890")).toBeNull();
    expect(normalisePhone("98765")).toBeNull();
  });

  it("stores a valid lead with +91 phone", () => {
    const r = SubmitLeadSchema.safeParse(base);
    expect(r.success && r.data.contact).toBe("+919876543210");
  });

  it("rejects when consent is not true", () => {
    expect(SubmitLeadSchema.safeParse({ ...base, consent: false }).success).toBe(false);
    expect(SubmitLeadSchema.safeParse({ ...base, consent: undefined }).success).toBe(false);
  });

  it("validates and lowercases emails", () => {
    const ok = SubmitLeadSchema.safeParse({ ...base, contactType: "email", contact: "A@B.com" });
    expect(ok.success && ok.data.contact).toBe("a@b.com");
    expect(
      SubmitLeadSchema.safeParse({ ...base, contactType: "email", contact: "nope" }).success,
    ).toBe(false);
  });
});
