import { expect, test } from "vitest";
import { canAccess } from "./access";
test("only the owner and shared users get access", () => {
  expect(canAccess("asha", "asha", [])).toBe(true);
  expect(canAccess("ben", "asha", ["ben"])).toBe(true);
  expect(canAccess("chen", "asha", ["ben"])).toBe(false);
});
