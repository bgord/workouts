import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import type * as Workouts from "+workouts";
import { WorkoutInProgressLimitForOwner } from "../invariants/workout-in-progress-limit-for-owner";
import { WorkoutScheduledFor } from "../value-objects/workout-scheduled-for";
import { WorkoutStatusEnum } from "../value-objects/workout-status";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  repo: Workouts.Ports.WorkoutRepositoryPort;
  GetWorkoutStatusForOwnerCountQuery: Workouts.Queries.GetWorkoutStatusForOwnerCount;
};

export const handleWorkoutStartCommand =
  (deps: Dependencies) => async (command: Workouts.Commands.WorkoutStartCommandType) => {
    const workout = await deps.repo.load(command.payload.workoutId);
    command.revision.validate(workout.revision.value);

    const count = await deps.GetWorkoutStatusForOwnerCountQuery.execute(
      command.payload.requesterId,
      WorkoutStatusEnum.in_progress,
    );

    WorkoutInProgressLimitForOwner.enforce({ count });

    const today = v.parse(
      WorkoutScheduledFor,
      tools.Day.fromTimestamp(deps.Clock.now().subtract(command.payload.timeZoneOffset)).toIsoId(),
    );

    workout.start(today, command.payload.requesterId);
    await deps.repo.save(workout);
  };
