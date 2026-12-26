import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as Exercises from "+exercises";
import * as VO from "+workouts/value-objects";

export const WORKOUT_EXERCISE_ADDED_EVENT = "WORKOUT_EXERCISE_ADDED_EVENT";

export const WorkoutExerciseAddedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(WORKOUT_EXERCISE_ADDED_EVENT),
  version: v.literal(5),
  payload: v.object({
    workoutId: VO.WorkoutId,
    workoutExerciseId: VO.WorkoutExerciseId,
    exerciseId: Exercises.VO.ExerciseId,
    exerciseName: VO.WorkoutExerciseName,
    exerciseDescription: VO.WorkoutExerciseDescription,
    resistance: VO.WorkoutExerciseResistance,
    laterality: VO.WorkoutExerciseLaterality,
    prescription: VO.ExercisePrescription,
    movementName: v.optional(VO.WorkoutMovementName),
    requesterId: Auth.VO.UserId,
  }),
});

export type WorkoutExerciseAddedEventType = v.InferOutput<typeof WorkoutExerciseAddedEvent>;
