import { copy } from "@/config/copy";
import { guideFor } from "@/config/content";
import type { ActionDef } from "@/config/actions";

export function ActionCard({ action, index }: { action: ActionDef; index: number }) {
  const guide = guideFor(action.contentKey);
  return (
    <li className="rounded-2xl bg-surface p-4">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-2 text-sm font-semibold text-lime-soft"
        >
          {index + 1}
        </span>
        <div className="flex flex-col gap-2">
          <h3 className="text-lg font-semibold leading-snug">{action.title}</h3>
          <p className="text-sm text-text-muted">{action.why}</p>
          <p className="text-sm">
            <span className="font-medium text-lime-soft">First step: </span>
            {action.firstStep}
          </p>
          {guide.placeholder ? (
            <p className="text-sm text-text-muted">
              {copy.result.readGuide} · {copy.result.guidePlaceholder}
            </p>
          ) : (
            <a
              href={guide.href}
              className="min-h-11 py-2 text-sm font-medium text-lime underline underline-offset-2"
            >
              {copy.result.readGuide}
            </a>
          )}
        </div>
      </div>
    </li>
  );
}
