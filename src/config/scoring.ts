import type { Pillar } from "./questions";

/** Max points per pillar. Must equal the sum of each pillar's best options (checked in tests). */
export const PILLAR_MAX: Record<Pillar, number> = {
  safety: 40,
  stability: 30,
  freedom: 30,
};

/** Tie-break and gating order: Safety → Stability → Freedom. */
export const PILLAR_ORDER: readonly Pillar[] = ["safety", "stability", "freedom"];

export type BandId = "survival" | "stabilising" | "building" | "freedom";

export interface Band {
  id: BandId;
  label: string;
  min: number;
  max: number;
  color: string;
}

export const BANDS: readonly Band[] = [
  { id: "survival", label: "Survival mode", min: 0, max: 39, color: "#F87171" },
  { id: "stabilising", label: "Getting stable", min: 40, max: 59, color: "#FBBF24" },
  { id: "building", label: "Building wealth", min: 60, max: 79, color: "#D4E676" },
  { id: "freedom", label: "On the freedom track", min: 80, max: 100, color: "#4ADE80" },
];

/**
 * Framework gating. If Safety is below this, a Safety action must come first.
 * Otherwise, if Stability is below its gate, a Stability action comes first.
 */
export const GATES: Partial<Record<Pillar, number>> = {
  safety: 20,
  stability: 15,
};

export const TOP_ACTIONS = 3;
