import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Workouts from "+workouts";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Workout.start", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("WorkoutIsDraft", async () => {
    const workout = Workouts.Aggregates.Workout.build(
      mocks.workoutId,
      [
        mocks.GenericWorkoutCreatedEvent,
        mocks.GenericWorkoutExerciseAddedEvent,
        mocks.GenericWorkoutExerciseTargetSetEvent,
        mocks.GenericWorkoutStartedEvent,
      ],
      deps,
    );

    expect(() => workout.start(mocks.workoutScheduledFor, mocks.userId)).toThrow(
      Workouts.Invariants.WorkoutIsDraft.error,
    );
  });

  test("WorkoutBelongsToUser", async () => {
    const workout = Workouts.Aggregates.Workout.build(
      mocks.workoutId,
      [
        mocks.GenericWorkoutCreatedEvent,
        mocks.GenericWorkoutExerciseAddedEvent,
        mocks.GenericWorkoutExerciseTargetSetEvent,
      ],
      deps,
    );

    expect(() => workout.start(mocks.workoutScheduledFor, mocks.anotherUserId)).toThrow(
      Workouts.Invariants.WorkoutBelongsToUser.error,
    );
  });

  test("WorkoutHasExercises", async () => {
    const workout = Workouts.Aggregates.Workout.build(
      mocks.workoutId,
      [mocks.GenericWorkoutCreatedEvent],
      deps,
    );

    expect(() => workout.start(mocks.workoutScheduledFor, mocks.userId)).toThrow(
      Workouts.Invariants.WorkoutHasExercises.error,
    );
  });

  test("WorkoutExercisesHaveTargets", async () => {
    const workout = Workouts.Aggregates.Workout.build(
      mocks.workoutId,
      [
        mocks.GenericWorkoutCreatedEvent,
        mocks.GenericWorkoutExerciseAddedEvent,
        mocks.GenericWorkoutExerciseAddedEventAnother,
        mocks.GenericWorkoutExerciseTargetSetEvent,
      ],
      deps,
    );

    expect(() => workout.start(mocks.workoutScheduledFor, mocks.userId)).toThrow(
      Workouts.Invariants.WorkoutExercisesHaveTargets.error,
    );
  });

  test("happy path", async () => {
    const workout = Workouts.Aggregates.Workout.build(
      mocks.workoutId,
      [
        mocks.GenericWorkoutCreatedEvent,
        mocks.GenericWorkoutExerciseAddedEvent,
        mocks.GenericWorkoutExerciseTargetSetEvent,
      ],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      workout.start(mocks.workoutScheduledFor, mocks.userId),
    );

    expect(workout.pullEvents()).toEqual([mocks.GenericWorkoutStartedEvent]);
  });

  test("happy path - late", async () => {
    const workout = Workouts.Aggregates.Workout.build(mocks.workoutId, mocks.workoutWithTargetHistory, deps);

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      workout.start(mocks.anotherWorkoutScheduledFor, mocks.userId),
    );

    expect(workout.pullEvents()).toEqual([
      mocks.GenericWorkoutRescheduledEvent,
      mocks.GenericWorkoutStartedEvent,
    ]);
  });

  test("happy path - early", async () => {
    const workout = Workouts.Aggregates.Workout.build(mocks.workoutId, mocks.workoutWithTargetHistory, deps);

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      workout.start(mocks.pastWorkoutScheduledFor, mocks.userId),
    );

    expect(workout.pullEvents()).toEqual([
      mocks.GenericWorkoutRescheduledEventPast,
      mocks.GenericWorkoutStartedEvent,
    ]);
  });
});
