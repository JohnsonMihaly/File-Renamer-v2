import { buildNewFilename } from "@/lib/utils/bluebook";

describe("buildNewFilename", () => {
  it("formats date and citation", () => {
    const out = buildNewFilename("2021-01-09", "171 FERC ¶ 61,123 (2020)", ".pdf");
    expect(out.startsWith("20210109, 171 FERC ¶ 61,123 (2020)")).toBe(true);
  });
});
