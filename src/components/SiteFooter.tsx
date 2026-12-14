import Link from "next/link";
import { copy } from "@/config/copy";
import { ConceptBadge } from "./ConceptBadge";
import { Disclaimer } from "./Disclaimer";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-olive/30 px-4 py-6">
      <div className="mx-auto flex max-w-xl flex-col gap-3">
        <ConceptBadge />
        <Disclaimer />
        <Link href="/privacy" className="text-xs text-text-muted underline underline-offset-2">
          {copy.footer.privacy}
        </Link>
      </div>
    </footer>
  );
}
