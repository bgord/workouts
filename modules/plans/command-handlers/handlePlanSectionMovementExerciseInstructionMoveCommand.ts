import type * as bg from "@bgord/bun";
import type * as Plans from "+plans";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  repo: Plans.Ports.PlanRepositoryPort;
};

export const handlePlanSectionMovementExerciseInstructionMoveCommand =
  (deps: Dependencies) =>
  async (command: Plans.Commands.PlanSectionMovementExerciseInstructionMoveCommandType) => {
    const plan = await deps.repo.load(command.payload.planId);
    command.revision.validate(plan.revision.value);
    plan.moveMovementExerciseInstruction(
      command.payload.planSectionId,
      command.payload.movementId,
      command.payload.exerciseInstructionId,
      command.payload.position,
      command.payload.requesterId,
    );
    await deps.repo.save(plan);
  };
