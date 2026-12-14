"use client";

import { primaryButton } from "@/components/ui";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-start justify-center gap-4 px-4 py-10">
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <p className="text-text-muted">This is on our side. Please try again in a moment.</p>
      <button type="button" onClick={reset} className={primaryButton}>
        Try again
      </button>
    </main>
  );
}
