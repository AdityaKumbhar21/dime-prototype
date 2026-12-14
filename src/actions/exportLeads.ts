"use server";

import { requireAdmin } from "@/lib/auth";
import { getAllLeadsForExport } from "@/lib/admin/queries";
import { parseRange, rangeStart, toCsv } from "@/lib/admin/format";

/** Returns CSV text (full contacts, admin only). The client turns it into a download. */
export async function exportLeadsCsv(range: string): Promise<string> {
  await requireAdmin();
  const leads = await getAllLeadsForExport(rangeStart(parseRange(range)));
  return toCsv(
    ["created_at", "name", "contact_type", "contact", "interest", "band", "score", "sample"],
    leads.map((l) => [l.createdAt, l.name, l.contactType, l.contact, l.interest, l.band, l.total, l.isSample]),
  );
}
