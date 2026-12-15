import { describe, expect, it } from "vitest";
import { archiveHref, clampPage } from "@/lib/archive";

describe("archiveHref", () => {
  it("drops defaults and keeps filters", () => {
    expect(archiveHref({})).toBe("/blog");
    expect(archiveHref({ sort: "newest", page: 1 })).toBe("/blog");
    expect(archiveHref({ category: "essays", tag: "slow living", sort: "oldest", page: 3 })).toBe(
      "/blog?category=essays&tag=slow+living&sort=oldest&page=3",
    );
  });
});

describe("clampPage", () => {
  it("keeps the page inside the range", () => {
    expect(clampPage(undefined, 4)).toBe(1);
    expect(clampPage("abc", 4)).toBe(1);
    expect(clampPage("-2", 4)).toBe(1);
    expect(clampPage("3", 4)).toBe(3);
    expect(clampPage("99", 4)).toBe(4);
    expect(clampPage("2", 0)).toBe(1);
  });
});
