import { ACTIONS, ACTION_BY_ID, type ActionDef, type Answers } from "@/config/actions";
import { QUESTIONS, type Pillar, type QuizQuestion } from "@/config/questions";
import {
  BANDS,
  GATES,
  PILLAR_MAX,
  PILLAR_ORDER,
  TOP_ACTIONS,
  type Band,
  type BandId,
} from "@/config/scoring";

export type PillarScores = Record<Pillar, number>;

export interface Result {
  total: number;
  pillars: PillarScores;
  band: BandId;
  actionIds: string[];
}

/** True when a question's skip rule applies to these answers. */
export function isSkipped(q: QuizQuestion, answers: Answers): boolean {
  return q.skip !== undefined && answers[q.skip.question] === q.skip.equals;
}

export function bandFor(total: number): Band {
  const clamped = Math.min(100, Math.max(0, total));
  const band = BANDS.find((b) => clamped >= b.min && clamped <= b.max);
  // BANDS covers 0–100 (checked in tests), so this fallback is unreachable.
  return band ?? BANDS[0]!;
}

export function pillarScores(answers: Answers): PillarScores {
  const scores: PillarScores = { safety: 0, stability: 0, freedom: 0 };
  for (const q of QUESTIONS) {
    if (q.pillar === "profile") continue;
    if (isSkipped(q, answers)) {
      scores[q.pillar] += q.skip?.awardPoints ?? 0;
      continue;
    }
    const picked = q.options.find((o) => o.id === answers[q.id]);
    scores[q.pillar] += picked?.points ?? 0;
  }
  return scores;
}

const pct = (pillar: Pillar, scores: PillarScores) => scores[pillar] / PILLAR_MAX[pillar];

/** Which pillar the first action must come from (Safety → Stability → Freedom). */
export function leadPillar(scores: PillarScores): Pillar {
  for (const p of PILLAR_ORDER) {
    const gate = GATES[p];
    if (gate !== undefined && scores[p] < gate) return p;
  }
  // No gate hit: weakest pillar by % of its max; ties go by PILLAR_ORDER.
  return PILLAR_ORDER.reduce((weakest, p) => (pct(p, scores) < pct(weakest, scores) ? p : weakest));
}

export function selectActions(answers: Answers, scores: PillarScores): string[] {
  const lead = leadPillar(scores);
  const order = new Map(ACTIONS.map((a, i) => [a.id, i]));

  const triggered = ACTIONS.filter((a) => !a.filler && a.trigger(answers)).sort(
    (a: ActionDef, b: ActionDef) =>
      Number(b.pillar === lead) - Number(a.pillar === lead) ||
      a.priority - b.priority ||
      pct(a.pillar, scores) - pct(b.pillar, scores) ||
      (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0),
  );

  const picked = triggered.slice(0, TOP_ACTIONS).map((a) => a.id);

  if (picked.length < TOP_ACTIONS) {
    // Fill with "keep it up" actions, strongest pillar first.
    const strongestFirst = [...PILLAR_ORDER].sort(
      (a, b) => pct(b, scores) - pct(a, scores) || PILLAR_ORDER.indexOf(a) - PILLAR_ORDER.indexOf(b),
    );
    for (const p of strongestFirst) {
      if (picked.length >= TOP_ACTIONS) break;
      const filler = ACTIONS.find((a) => a.filler && a.pillar === p);
      if (filler && !picked.includes(filler.id)) picked.push(filler.id);
    }
  }
  return picked;
}

/** Pure, deterministic. The server calls this; clients never send a score. */
export function scoreAnswers(answers: Answers): Result {
  const pillars = pillarScores(answers);
  const total = pillars.safety + pillars.stability + pillars.freedom;
  return {
    total,
    pillars,
    band: bandFor(total).id,
    actionIds: selectActions(answers, pillars),
  };
}

export function getAction(id: string): ActionDef | undefined {
  return ACTION_BY_ID.get(id);
}
