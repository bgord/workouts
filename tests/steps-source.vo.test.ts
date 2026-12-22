import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Measurements from "+measurements";

describe("StepsSource", () => {
  test("happy path", () => {
    expect(v.safeParse(Measurements.VO.StepsSource, "manual").success).toEqual(true);
  });

  test("rejects invalid", () => {
    expect(() => v.parse(Measurements.VO.StepsSource, "invalid")).toThrow("steps.source.invalid");
  });
});
