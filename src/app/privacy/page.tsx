import type { Metadata } from "next";
import Link from "next/link";
import { copy } from "@/config/copy";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-4 py-8">
      <h1 className="text-3xl font-bold">Privacy</h1>
      <p className="text-text-muted">
        This is an unofficial concept demo. Here is, in plain words, what it stores and why.
      </p>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold">What we store</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-text-muted">
          <li>
            <span className="text-text">Your quiz answers</span>, as option choices. Income is kept
            as a bracket (for example &quot;₹50k–1L&quot;), never an exact amount.
          </li>
          <li>
            <span className="text-text">Your score and next steps</span>, so your result page and
            share image can be shown again.
          </li>
          <li>
            <span className="text-text">Your name and WhatsApp number or email</span>, only if you
            choose to send them after seeing your result and tick the consent box. We also save the
            exact consent wording you agreed to.
          </li>
          <li>
            <span className="text-text">Simple usage events</span> (such as &quot;quiz started&quot;)
            with a random session id, to see where people drop off. No ad or third-party trackers
            are used.
          </li>
          <li>
            A <span className="text-text">scrambled (hashed) version of your IP address</span> is
            used only to limit spam. The raw address is not stored.
          </li>
        </ul>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold">What we do not store</h2>
        <p className="text-text-muted">
          The emergency fund calculator runs only on your device. The amounts you type are never
          sent to us or saved.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold">Why</h2>
        <p className="text-text-muted">
          To show you your score, to follow up on the topic you picked if you shared your details,
          and to understand how the demo is used.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold">Deleting your data</h2>
        <p className="text-text-muted">
          Email{" "}
          <a className="text-lime underline underline-offset-2" href={`mailto:${copy.privacy.deletionEmail}`}>
            {copy.privacy.deletionEmail}
          </a>{" "}
          from the address you shared (or include your result link) and we will delete your data.
        </p>
      </section>

      <Link href="/" className="min-h-11 py-2 text-lime underline underline-offset-2">
        ← Back to the quiz
      </Link>
    </main>
  );
}
