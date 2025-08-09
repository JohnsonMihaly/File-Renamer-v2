import { assembleBluebook } from "@/lib/parsers/citation";

describe("assembleBluebook", () => {
  it("detects FERC reporter citation", () => {
    const text = "171 FERC ¶ 61,123 (2020) some text";
    const res = assembleBluebook(text);
    expect(res.kind).toBe("FERC");
    expect(res.citation).toContain("FERC ¶ 61,123");
    expect(res.confidence).toBeGreaterThan(0.5);
  });

  it("detects case citation with F.3d reporter", () => {
    const text = "Decided: September 5, 2001\nSmith v. Jones, 123 F.3d 456 (9th Cir. 2001)";
    const res = assembleBluebook(text);
    expect(res.kind).toBe("case");
    expect(res.citation).toContain("123 F.3d 456");
  });
});
