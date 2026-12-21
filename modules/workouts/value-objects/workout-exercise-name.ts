import * as v from "valibot";

export const WorkoutExerciseNameError = { Type: "workout.exercise.name.type" };

export const WorkoutExerciseName = v.pipe(
  v.string(WorkoutExerciseNameError.Type),
  v.brand("WorkoutExerciseName"),
);

export type WorkoutExerciseNameType = v.InferOutput<typeof WorkoutExerciseName>;
