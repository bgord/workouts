import * as v from "valibot";

export const WorkoutMovementNameError = { Type: "workout.movement.name.type" };

export const WorkoutMovementName = v.pipe(
  v.string(WorkoutMovementNameError.Type),
  v.brand("WorkoutMovementName"),
);

export type WorkoutMovementNameType = v.InferOutput<typeof WorkoutMovementName>;
