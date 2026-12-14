import "server-only";
import { sql, type SQL } from "drizzle-orm";
import { getDb } from "@/lib/db/client";

type Row = Record<string, unknown>;

async function rows(q: SQL): Promise<Row[]> {
  const res = await getDb().execute(q);
  return res.rows as Row[];
}

const num = (v: unknown) => Number(v ?? 0);
const str = (v: unknown) => String(v ?? "");

/** `from <= col < to`; either bound may be open. */
const since = (col: SQL, from: Date | null, to: Date | null = null): SQL => {
  const lo = from ? sql`${col} >= ${from.toISOString()}::timestamptz` : sql`true`;
  const hi = to ? sql`${col} < ${to.toISOString()}::timestamptz` : sql`true`;
  return sql`(${lo} and ${hi})`;
};

/** One row per visitor session even when the browser blocked sessionStorage (null session). */
const sessionKey = sql`coalesce(session_id, id::text)`;

export interface FunnelStep {
  key: "landing_view" | "quiz_start" | "quiz_complete" | "lead" | "cta_click";
  label: string;
  count: number;
}

export async function getFunnel(from: Date | null, to: Date | null = null): Promise<FunnelStep[]> {
  const [events, lead] = await Promise.all([
    rows(sql`
      select name, count(distinct ${sessionKey})::int as n
      from events
      where name in ('landing_view','quiz_start','quiz_complete','cta_click')
        and ${since(sql`created_at`, from, to)}
      group by name`),
    rows(sql`select count(*)::int as n from leads where ${since(sql`created_at`, from, to)}`),
  ]);
  const by = new Map(events.map((r) => [str(r.name), num(r.n)]));
  return [
    { key: "landing_view", label: "Landing views", count: by.get("landing_view") ?? 0 },
    { key: "quiz_start", label: "Quiz starts", count: by.get("quiz_start") ?? 0 },
    { key: "quiz_complete", label: "Quiz completes", count: by.get("quiz_complete") ?? 0 },
    { key: "lead", label: "Leads", count: num(lead[0]?.n) },
    { key: "cta_click", label: "CTA clicks", count: by.get("cta_click") ?? 0 },
  ];
}

export interface Count {
  key: string;
  count: number;
}

export async function getBandCounts(from: Date | null): Promise<Count[]> {
  const r = await rows(sql`
    select band as key, count(*)::int as n from quiz_results
    where ${since(sql`created_at`, from)} group by band`);
  return r.map((x) => ({ key: str(x.key), count: num(x.n) }));
}

export async function getLeadsByInterest(from: Date | null): Promise<Count[]> {
  const r = await rows(sql`
    select interest as key, count(*)::int as n from leads
    where ${since(sql`created_at`, from)} group by interest`);
  return r.map((x) => ({ key: str(x.key), count: num(x.n) }));
}

export interface IncomeRow {
  income: string;
  completes: number;
  leads: number;
}

export async function getByIncome(from: Date | null): Promise<IncomeRow[]> {
  const r = await rows(sql`
    select r.income, count(distinct r.id)::int as completes, count(l.id)::int as leads
    from quiz_results r left join leads l on l.result_id = r.id
    where ${since(sql`r.created_at`, from)}
    group by r.income`);
  return r.map((x) => ({ income: str(x.income), completes: num(x.completes), leads: num(x.leads) }));
}

export interface SourceRow {
  source: string;
  views: number;
  completes: number;
  leads: number;
}

export async function getTopSources(from: Date | null, limit = 8): Promise<SourceRow[]> {
  const [views, completes] = await Promise.all([
    rows(sql`
      select coalesce(source, 'direct') as source, count(distinct ${sessionKey})::int as n
      from events where name = 'landing_view' and ${since(sql`created_at`, from)}
      group by 1`),
    rows(sql`
      select coalesce(r.source, 'direct') as source, count(distinct r.id)::int as completes,
             count(l.id)::int as leads
      from quiz_results r left join leads l on l.result_id = r.id
      where ${since(sql`r.created_at`, from)} group by 1`),
  ]);
  const map = new Map<string, SourceRow>();
  const get = (s: string) => {
    let row = map.get(s);
    if (!row) map.set(s, (row = { source: s, views: 0, completes: 0, leads: 0 }));
    return row;
  };
  for (const v of views) get(str(v.source)).views = num(v.n);
  for (const c of completes) {
    const row = get(str(c.source));
    row.completes = num(c.completes);
    row.leads = num(c.leads);
  }
  return [...map.values()]
    .sort((a, b) => b.views - a.views || b.completes - a.completes)
    .slice(0, limit);
}

/**
 * Where people stop: for sessions that started but never completed, the last question
 * they answered ("" = left before answering anything). Counting each person once at the
 * point they left avoids blaming questions that were simply skipped (e.g. term cover).
 */
export async function getStopPoints(from: Date | null): Promise<Count[]> {
  const r = await rows(sql`
    with started as (
      select distinct ${sessionKey} as sk from events
      where name = 'quiz_start' and ${since(sql`created_at`, from)}
    ),
    completed as (
      select distinct ${sessionKey} as sk from events
      where name = 'quiz_complete' and ${since(sql`created_at`, from)}
    ),
    last_answer as (
      select distinct on (${sessionKey}) ${sessionKey} as sk, props->>'q_id' as q
      from events
      where name = 'question_answered' and ${since(sql`created_at`, from)}
      order by ${sessionKey}, created_at desc
    )
    select coalesce(la.q, '') as key, count(*)::int as n
    from started s
    left join last_answer la on la.sk = s.sk
    where s.sk not in (select sk from completed)
    group by 1`);
  return r.map((x) => ({ key: str(x.key), count: num(x.n) }));
}

export interface DayPoint {
  day: string;
  leads: number;
}

/** Leads per complete day (today is excluded: a partial day would look like a drop), zero-filled. */
export async function getDailyLeads(from: Date | null): Promise<DayPoint[]> {
  const start = from
    ? sql`${from.toISOString()}::timestamptz`
    : sql`coalesce((select min(created_at) from leads), now())`;
  const r = await rows(sql`
    select to_char(d, 'YYYY-MM-DD') as day, count(l.id)::int as n
    from generate_series(date_trunc('day', ${start}), date_trunc('day', now()) - interval '1 day', interval '1 day') d
    left join leads l on l.created_at >= d and l.created_at < d + interval '1 day'
    group by d order by d`);
  return r.map((x) => ({ day: str(x.day), leads: num(x.n) }));
}

export interface LeadListRow {
  id: string;
  createdAt: string;
  name: string;
  contact: string;
  contactType: string;
  interest: string;
  band: string;
  total: number;
  isSample: boolean;
}

export async function getLatestLeads(from: Date | null, limit = 50): Promise<LeadListRow[]> {
  const r = await rows(sql`
    select l.id, l.created_at, l.name, l.contact, l.contact_type, l.interest, l.is_sample,
           q.band, q.total
    from leads l join quiz_results q on q.id = l.result_id
    where ${since(sql`l.created_at`, from)}
    order by l.created_at desc limit ${limit}`);
  return r.map((x) => ({
    id: str(x.id),
    createdAt: new Date(str(x.created_at)).toISOString(),
    name: str(x.name),
    contact: str(x.contact),
    contactType: str(x.contact_type),
    interest: str(x.interest),
    band: str(x.band),
    total: num(x.total),
    isSample: Boolean(x.is_sample),
  }));
}

export async function getAllLeadsForExport(from: Date | null): Promise<LeadListRow[]> {
  return getLatestLeads(from, 50_000);
}
