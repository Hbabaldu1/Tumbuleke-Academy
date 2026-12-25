import { describe, expect, it } from "vitest";
import { rankCourseMaterials } from "./retrieval";

const materials = [
  { title: "Computer safety", lesson: "Protecting accounts", content: "Use strong passwords and multi-factor authentication.", sourceUri: null },
  { title: "Spreadsheet formulas", lesson: "Calculations", content: "Use SUM and AVERAGE to calculate values.", sourceUri: null },
  { title: "Web browsing", lesson: "Internet basics", content: "A browser displays web pages.", sourceUri: null },
];

describe("published course material retrieval ranking", () => {
  it("ranks relevant titles and lessons ahead of unrelated material", () => {
    const result = rankCourseMaterials(materials, "How do spreadsheet formulas calculate an average?");
    expect(result[0]?.title).toBe("Spreadsheet formulas");
    expect(result).toHaveLength(1);
  });

  it("returns no official source when nothing matches", () => {
    expect(rankCourseMaterials(materials, "Explain ocean tides")).toEqual([]);
  });

  it("caps the number of sources supplied to the model", () => {
    expect(rankCourseMaterials([...materials, ...materials], "web browser internet", 2)).toHaveLength(2);
  });
});
