import { describe, expect, it } from "vitest";
import { logoData, MAX_LOGO_CHARS } from "./logo";

const file = (type: string) => new File(["x"], "logo", { type });

describe("a brand's logo", () => {
  it("is made smaller until it fits", async () => {
    const tried: number[] = [];
    const got = await logoData(file("image/png"), async (_, max) => { tried.push(max); return "x".repeat(max > 300 ? MAX_LOGO_CHARS + 1 : 10); });
    expect(tried).toEqual([400, 300]);
    expect(got).toHaveLength(10);
  });
  it("is refused when it is not a picture, or never fits", async () => {
    await expect(logoData(file("application/pdf"), async () => "x")).rejects.toThrow("PNG");
    await expect(logoData(file("image/png"), async () => "x".repeat(MAX_LOGO_CHARS + 1))).rejects.toThrow("too detailed");
  });
});
