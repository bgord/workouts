import { describe, expect, test } from "bun:test";
import * as Workouts from "+workouts";
import * as mocks from "./mocks";

const press = { movementName: mocks.workoutMovementName };
const other = { movementName: mocks.anotherWorkoutMovementName };
const unnamed = { movementName: null };

const first = { name: mocks.workoutMovementName, placement: Workouts.VO.MovementPlacementOptions.first };
const following = { ...first, placement: Workouts.VO.MovementPlacementOptions.following };

describe("WorkoutExerciseMovement", () => {
  test("first exercise of the workout", () => {
    expect(
      new Workouts.Services.WorkoutExerciseMovement({ exercises: [press, press], index: 0 }).calculate(),
    ).toEqual(first);
  });

  test("after an exercise of the same movement", () => {
    expect(
      new Workouts.Services.WorkoutExerciseMovement({ exercises: [press, press], index: 1 }).calculate(),
    ).toEqual(following);
  });

  test("after an exercise of another movement", () => {
    expect(
      new Workouts.Services.WorkoutExerciseMovement({
        exercises: [press, other, press],
        index: 2,
      }).calculate(),
    ).toEqual(first);
  });

  test("after an exercise without a movement", () => {
    expect(
      new Workouts.Services.WorkoutExerciseMovement({ exercises: [unnamed, press], index: 1 }).calculate(),
    ).toEqual(first);
  });

  test("without a movement", () => {
    expect(
      new Workouts.Services.WorkoutExerciseMovement({ exercises: [unnamed, unnamed], index: 1 }).calculate(),
    ).toEqual(null);
  });
});
