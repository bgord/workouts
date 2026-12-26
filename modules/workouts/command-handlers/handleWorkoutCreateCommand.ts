import type * as bg from "@bgord/bun";
import * as v from "valibot";
import type * as Plans from "+plans";
import type * as Workouts from "+workouts";
import { Workout } from "../aggregates/workout";
import { WorkoutDraftLimitForOwner } from "../invariants/workout-draft-limit-for-owner";
import { WorkoutPlanReady } from "../invariants/workout-plan-ready";
import { WorkoutPlanSectionReady } from "../invariants/workout-plan-section-ready";
import { WorkoutExerciseDescription } from "../value-objects/workout-exercise-description";
import { WorkoutExerciseId } from "../value-objects/workout-exercise-id";
import { WorkoutExerciseLaterality } from "../value-objects/workout-exercise-laterality";
import { WorkoutExerciseName } from "../value-objects/workout-exercise-name";
import { WorkoutExerciseResistance } from "../value-objects/workout-exercise-resistance";
import { WorkoutMovementName } from "../value-objects/workout-movement-name";
import { WorkoutPlanName } from "../value-objects/workout-plan-name";
import { WorkoutPlanSectionCooldown } from "../value-objects/workout-plan-section-cooldown";
import { WorkoutPlanSectionName } from "../value-objects/workout-plan-section-name";
import { WorkoutPlanSectionWarmup } from "../value-objects/workout-plan-section-warmup";
import { WorkoutStatusEnum } from "../value-objects/workout-status";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  repo: Workouts.Ports.WorkoutRepositoryPort;
  GetFinalizedPlanOHQ: Plans.OHQ.GetFinalizedPlanOHQ;
  GetWorkoutStatusForOwnerCountQuery: Workouts.Queries.GetWorkoutStatusForOwnerCount;
};

export const handleWorkoutCreateCommand =
  (deps: Dependencies) => async (command: Workouts.Commands.WorkoutCreateCommandType) => {
    const { plan } = WorkoutPlanReady.enforce({
      plan: await deps.GetFinalizedPlanOHQ.execute(command.payload.planId, command.payload.userId),
    });

    const { section } = WorkoutPlanSectionReady.enforce({
      section: plan.sections.find((section) => section.id === command.payload.planSectionId),
    });

    const count = await deps.GetWorkoutStatusForOwnerCountQuery.execute(
      command.payload.userId,
      WorkoutStatusEnum.draft,
    );

    WorkoutDraftLimitForOwner.enforce({ count });

    const workout = Workout.create(
      command.payload.workoutId,
      command.payload.planId,
      v.parse(WorkoutPlanName, plan.name),
      section.id,
      v.parse(WorkoutPlanSectionName, section.name),
      v.parse(v.optional(WorkoutPlanSectionWarmup), section.warmup ?? undefined),
      v.parse(v.optional(WorkoutPlanSectionCooldown), section.cooldown ?? undefined),
      command.payload.scheduledFor,
      command.payload.userId,
      deps,
    );

    for (const movement of section.movements) {
      for (const instruction of movement.exerciseInstructions) {
        workout.addExercise(
          v.parse(WorkoutExerciseId, deps.IdProvider.generate()),
          instruction.exercise.id,
          v.parse(WorkoutExerciseName, instruction.exercise.name),
          v.parse(WorkoutExerciseDescription, instruction.exercise.description),
          v.parse(WorkoutExerciseResistance, instruction.exercise.resistance),
          v.parse(WorkoutExerciseLaterality, instruction.exercise.laterality),
          {
            sets: instruction.sets,
            reps: instruction.reps,
            progression: instruction.progression,
            rir: instruction.rir ?? undefined,
          },
          v.parse(WorkoutMovementName, movement.name),
          command.payload.userId,
        );
      }
    }

    await deps.repo.save(workout);
  };
