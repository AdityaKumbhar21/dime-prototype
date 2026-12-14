import { eq } from "drizzle-orm";
import { schema, scriptDb } from "./db";

/** Deletes only rows flagged is_sample. Real data is never touched. */
async function main() {
  const db = scriptDb();
  const ev = await db.delete(schema.events).where(eq(schema.events.isSample, true)).returning({ id: schema.events.id });
  const ld = await db.delete(schema.leads).where(eq(schema.leads.isSample, true)).returning({ id: schema.leads.id });
  const qr = await db
    .delete(schema.quizResults)
    .where(eq(schema.quizResults.isSample, true))
    .returning({ id: schema.quizResults.id });
  console.log(`Removed sample rows: ${ev.length} events, ${ld.length} leads, ${qr.length} results`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
