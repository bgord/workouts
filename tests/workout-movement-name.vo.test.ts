import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Workouts from "+workouts";

describe("WorkoutMovementName", () => {
  test("happy path", () => {
    expect(v.safeParse(Workouts.VO.WorkoutMovementName, "Bench Press").success).toEqual(true);
  });

  test("rejects non-string", () => {
    expect(() => v.parse(Workouts.VO.WorkoutMovementName, null)).toThrow("workout.movement.name.type");
  });
});
