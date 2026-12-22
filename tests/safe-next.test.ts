import { describe, expect, it } from "vitest";
import { safeNext } from "@/lib/safe-next";

describe("safeNext (where an email link may send the player)", () => {
  it("keeps paths on this site", () => {
    expect(safeNext("/account/reset-password")).toBe("/account/reset-password");
  });
  it("refuses other websites and odd paths", () => {
    for (const bad of ["https://evil.example", "//evil.example", "/\\evil.example", "evil", ""]) expect(safeNext(bad)).toBe("/map");
    expect(safeNext(null, "/x")).toBe("/x");
  });
});
