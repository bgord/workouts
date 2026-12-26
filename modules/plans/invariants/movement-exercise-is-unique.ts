import * as bg from "@bgord/bun";
import type * as VO from "+plans/value-objects";

class MovementExerciseIsUniqueError extends Error {}

type MovementExerciseIsUniqueConfigType = {
  exerciseId: VO.ExerciseInstructionType["exerciseId"];
  exerciseInstructions: ReadonlyArray<Pick<VO.ExerciseInstructionType, "exerciseId">>;
};

class MovementExerciseIsUniqueFactory extends bg.Invariant<MovementExerciseIsUniqueConfigType> {
  passes(config: MovementExerciseIsUniqueConfigType) {
    return !config.exerciseInstructions.some(
      (exerciseInstruction) => exerciseInstruction.exerciseId === config.exerciseId,
    );
  }

  message = "movement.exercise.is.unique";
  error = MovementExerciseIsUniqueError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const MovementExerciseIsUnique = new MovementExerciseIsUniqueFactory();
