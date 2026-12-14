import { describe, expect, it } from "vitest";
import {
  biggestLeak,
  csvCell,
  fmtPct,
  maskContact,
  parseRange,
  previousWindow,
  rangeStart,
  relChange,
  stepPct,
  toCsv,
} from "./format";

describe("maskContact", () => {
  it("masks phones", () => expect(maskContact("+919876543210", "whatsapp")).toBe("+91 98•••••10"));
  it("masks emails", () => expect(maskContact("asha@gmail.com", "email")).toBe("a•••@gmail.com"));
  it("never leaks a short value", () => expect(maskContact("+9112", "whatsapp")).toBe("•••"));
});

describe("csv", () => {
  it("quotes and escapes quotes", () => expect(csvCell('a "b", c')).toBe('"a ""b"", c"'));
  it("neutralises formula injection", () => {
    for (const bad of ["=SUM(A1)", "+cmd", "-1+2", "@x", "\tx"]) {
      expect(csvCell(bad).startsWith(`"'`)).toBe(true);
    }
  });
  it("keeps valid +91 phone numbers intact", () => {
    expect(csvCell("+919876543210")).toBe('"+919876543210"');
  });
  it("renders null as empty and joins rows with CRLF", () => {
    expect(toCsv(["a", "b"], [[1, null]])).toBe('"a","b"\r\n"1",""');
  });
});

describe("range + conversion", () => {
  it("parses ranges with a 30 default", () => {
    expect(parseRange("7")).toBe("7");
    expect(parseRange("all")).toBe("all");
    expect(parseRange("nonsense")).toBe("30");
    expect(parseRange(undefined)).toBe("30");
  });
  it("computes the window start", () => {
    expect(rangeStart("all")).toBeNull();
    expect(rangeStart("7", 8 * 86_400_000)?.getTime()).toBe(86_400_000);
  });
  it("step conversion handles zero", () => {
    expect(stepPct(0, 5)).toBeNull();
    expect(stepPct(200, 150)).toBe(75);
  });
});

describe("dashboard maths", () => {
  it("previous window has the same length and ends where the current starts", () => {
    const now = 100 * 86_400_000;
    const w = previousWindow("7", now)!;
    expect(w.to.getTime()).toBe(rangeStart("7", now)!.getTime());
    expect(w.to.getTime() - w.from.getTime()).toBe(7 * 86_400_000);
    expect(previousWindow("all", now)).toBeNull();
  });
  it("relative change handles a zero base", () => {
    expect(relChange(120, 100)).toBeCloseTo(0.2);
    expect(relChange(5, 0)).toBeNull();
  });
  it("finds the step with the lowest conversion", () => {
    expect(biggestLeak([5000, 3600, 2600, 850, 540])).toBe(3);
    expect(biggestLeak([0, 0])).toBeNull();
  });
  it("formats percentages", () => {
    expect(fmtPct(0.3333)).toBe("33%");
    expect(fmtPct(null)).toBe("–");
  });
});
