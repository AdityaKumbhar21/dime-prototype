import { copy } from "@/config/copy";

export function ConceptBadge() {
  return (
    <p className="inline-block rounded-full border border-olive/50 px-3 py-1 text-xs text-lime-soft">
      {copy.conceptBadge}
    </p>
  );
}
