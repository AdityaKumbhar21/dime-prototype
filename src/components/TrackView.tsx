"use client";

import { useEffect, useRef } from "react";
import { captureSource, track } from "@/lib/events";

/** Tiny client island: captures ?src= and fires a page-view style event once. */
export function TrackView({ event }: { event: "landing_view" }) {
  const fired = useRef(false);
  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    const source = captureSource();
    track(event, { source: source ?? null });
  }, [event]);
  return null;
}
