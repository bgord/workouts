import * as bg from "@bgord/bun";
import * as VO from "+plans/value-objects";

class MovementExerciseInstructionLimitError extends Error {}

type MovementExerciseInstructionLimitConfigType = {
  exerciseInstructions: ReadonlyArray<Pick<VO.ExerciseInstructionType, "id">>;
};

class MovementExerciseInstructionLimitFactory extends bg.Invariant<MovementExerciseInstructionLimitConfigType> {
  passes(config: MovementExerciseInstructionLimitConfigType) {
    return config.exerciseInstructions.length < VO.MovementExerciseInstructionLimitMax;
  }

  message = "movement.exercise.instruction.limit";
  error = MovementExerciseInstructionLimitError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const MovementExerciseInstructionLimit = new MovementExerciseInstructionLimitFactory();
