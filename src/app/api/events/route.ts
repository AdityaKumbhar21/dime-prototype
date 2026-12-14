import { EventSchema } from "@/lib/validation";
import { recordEvent } from "@/lib/eventsServer";
import { rateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";

/** First-party analytics beacon. Always answers 204 so it can never break a page. */
export async function POST(req: Request): Promise<Response> {
  try {
    const text = await req.text();
    if (text.length > 2048) return new Response(null, { status: 204 });

    const parsed = EventSchema.safeParse(JSON.parse(text));
    if (!parsed.success) return new Response(null, { status: 204 });

    if (!(await rateLimit("events", 300, 600))) return new Response(null, { status: 204 });

    const { name, sessionId, source, props } = parsed.data;
    await recordEvent({ name, sessionId, source, props });
  } catch {
    // swallow: analytics must never error to the client
  }
  return new Response(null, { status: 204 });
}
