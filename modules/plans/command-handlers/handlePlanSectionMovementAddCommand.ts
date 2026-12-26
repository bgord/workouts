import type * as bg from "@bgord/bun";
import type * as Exercises from "+exercises";
import type * as Plans from "+plans";
import { PlanSectionExerciseExists } from "../invariants/plan-section-exercise-exists";
import { PlanSectionExerciseInstructionProgressionIsApplicable } from "../invariants/plan-section-exercise-instruction-progression-is-applicable";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  repo: Plans.Ports.PlanRepositoryPort;
  GetExerciseOHQ: Exercises.OHQ.GetExerciseOHQ;
};

export const handlePlanSectionMovementAddCommand =
  (deps: Dependencies) => async (command: Plans.Commands.PlanSectionMovementAddCommandType) => {
    const plan = await deps.repo.load(command.payload.planId);
    command.revision.validate(plan.revision.value);

    const { exercise } = PlanSectionExerciseExists.enforce({
      exercise: await deps.GetExerciseOHQ.execute(command.payload.exerciseInstruction.exerciseId),
    });

    PlanSectionExerciseInstructionProgressionIsApplicable.enforce({
      resistance: exercise.resistance,
      progression: command.payload.exerciseInstruction.progression,
    });

    plan.addSectionMovement(
      command.payload.planSectionId,
      command.payload.movementId,
      command.payload.movementName,
      command.payload.exerciseInstruction,
      command.payload.requesterId,
    );
    await deps.repo.save(plan);
  };
