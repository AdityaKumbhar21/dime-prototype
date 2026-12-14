import Link from "next/link";
import { primaryButton } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-start justify-center gap-4 px-4 py-10">
      <p className="text-sm text-text-muted">404</p>
      <h1 className="text-3xl font-bold">We couldn&apos;t find that page</h1>
      <p className="text-text-muted">
        The link may be wrong, or the result may no longer exist. You can take the quiz again in
        about two minutes.
      </p>
      <Link href="/" className={primaryButton}>
        Back to the start
      </Link>
    </main>
  );
}
