import * as bg from "@bgord/bun";
import type * as VO from "+plans/value-objects";

class MovementHasOtherExerciseInstructionsError extends Error {}

type MovementHasOtherExerciseInstructionsConfigType = {
  exerciseInstructions: ReadonlyArray<Pick<VO.ExerciseInstructionType, "id">>;
};

class MovementHasOtherExerciseInstructionsFactory extends bg.Invariant<MovementHasOtherExerciseInstructionsConfigType> {
  passes(config: MovementHasOtherExerciseInstructionsConfigType) {
    return config.exerciseInstructions.length > 1;
  }

  message = "movement.has.other.exercise.instructions";
  error = MovementHasOtherExerciseInstructionsError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const MovementHasOtherExerciseInstructions = new MovementHasOtherExerciseInstructionsFactory();
