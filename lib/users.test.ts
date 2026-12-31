import { expect, test } from "vitest";
import {
  newUserSchema,
  shareTargetSchema,
  shareTargetsSchema,
} from "./users";

test("new user profile trims its name and accepts an optional description", () => {
  expect(newUserSchema.parse({ name: "  Maya Lin ", description: "Product design" })).toEqual({
    name: "Maya Lin",
    description: "Product design",
  });
  expect(newUserSchema.parse({ name: "Maya", description: "" }).description).toBe("");
});

test("new user profile rejects short names and oversized descriptions", () => {
  expect(newUserSchema.safeParse({ name: "A", description: "" }).success).toBe(false);
  expect(newUserSchema.safeParse({ name: "Maya", description: "x".repeat(161) }).success).toBe(false);
});

test("share targets accept both seeded text IDs and generated profile IDs", () => {
  expect(shareTargetSchema.safeParse("ben").success).toBe(true);
  expect(shareTargetSchema.safeParse("2ef55f7a-11fc-413c-87d1-1f12f806691b").success).toBe(true);
  expect(shareTargetSchema.safeParse("").success).toBe(false);
  expect(shareTargetsSchema.parse(["ben", "2ef55f7a-11fc-413c-87d1-1f12f806691b"])).toHaveLength(2);
  expect(shareTargetsSchema.safeParse([]).success).toBe(false);
});
