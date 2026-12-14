"use client";

import { useState } from "react";
import { copy } from "@/config/copy";
import { track } from "@/lib/events";
import { secondaryButton } from "./ui";

/** Web Share API with the story image when supported, otherwise a download. */
export function ShareButton({ resultId }: { resultId: string }) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  async function onClick() {
    setBusy(true);
    setNote("");
    track("share_click");
    try {
      const res = await fetch(`/api/og/${resultId}`);
      if (!res.ok) throw new Error("image failed");
      const blob = await res.blob();
      const file = new File([blob], "my-money-health-score.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: copy.appName });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = file.name;
        a.click();
        URL.revokeObjectURL(url);
        setNote("Image saved. Post it to your story!");
      }
    } catch (err) {
      // The user closing the share sheet throws AbortError; that's not a failure.
      if (!(err instanceof DOMException && err.name === "AbortError")) {
        setNote("Couldn't prepare the image. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <button type="button" onClick={onClick} disabled={busy} className={secondaryButton}>
        {busy ? "Preparing…" : copy.result.shareCta}
      </button>
      <p className="min-h-5 text-sm text-text-muted" aria-live="polite">
        {note}
      </p>
    </div>
  );
}
