import { detectDecisionDate } from "@/lib/parsers/date-parser";

describe("detectDecisionDate", () => {
  it("finds Issued date", () => {
    const text = "Issued: March 12, 2020\nSome content";
    const res = detectDecisionDate(text);
    expect(res.dateISO).toBe("2020-03-12");
    expect(res.confidence).toBeGreaterThanOrEqual(0.8);
  });
});
