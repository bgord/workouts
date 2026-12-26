import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Plans from "+plans";

describe("MovementName", () => {
  test("happy path", () => {
    expect(v.safeParse(Plans.VO.MovementName, "f".repeat(64)).success).toEqual(true);
    expect(v.safeParse(Plans.VO.MovementName, "Chest horizontal push").success).toEqual(true);
    expect(v.safeParse(Plans.VO.MovementName, "Chest / Triceps").success).toEqual(true);
  });

  test("happy path - trimmed", () => {
    expect(v.parse(Plans.VO.MovementName, "  Chest / Triceps\n")).toEqual(
      v.parse(Plans.VO.MovementName, "Chest / Triceps"),
    );
  });

  test("rejects non-string - null", () => {
    expect(() => v.parse(Plans.VO.MovementName, null)).toThrow("movement.name.type");
  });

  test("rejects non-string - number", () => {
    expect(() => v.parse(Plans.VO.MovementName, 2024)).toThrow("movement.name.type");
  });

  test("rejects empty", () => {
    expect(() => v.parse(Plans.VO.MovementName, "")).toThrow("movement.name.invalid");
  });

  test("rejects whitespace only", () => {
    expect(() => v.parse(Plans.VO.MovementName, " \n\t ")).toThrow("movement.name.invalid");
  });

  test("rejects too long", () => {
    expect(() => v.parse(Plans.VO.MovementName, "f".repeat(65))).toThrow("movement.name.invalid");
  });

  test("rejects too short", () => {
    expect(() => v.parse(Plans.VO.MovementName, "f".repeat(2))).toThrow("movement.name.invalid");
  });
});
