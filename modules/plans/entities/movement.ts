import type * as Exercises from "+exercises";
import * as Invariants from "+plans/invariants";
import type * as VO from "+plans/value-objects";

export class Movement implements VO.Movement {
  exerciseInstructions: Array<VO.ExerciseInstructionType> = [];

  constructor(
    readonly id: VO.MovementIdType,
    public name?: VO.MovementNameType,
  ) {}

  guardRename(name: VO.MovementNameType) {
    Invariants.MovementNameHasChanged.enforce({ current: this.name, incoming: name });
  }

  guardInstructionAdd(exerciseInstruction: VO.ExerciseInstructionType) {
    Invariants.MovementExerciseInstructionLimit.enforce({ exerciseInstructions: this.exerciseInstructions });
    this.guardInstructionExercise(exerciseInstruction);
  }

  guardInstructionExercise(incoming: Pick<VO.ExerciseInstructionType, "id" | "exerciseId">) {
    Invariants.MovementExerciseIsUnique.enforce({
      exerciseId: incoming.exerciseId,
      exerciseInstructions: this.exerciseInstructions.filter(
        (exerciseInstruction) => exerciseInstruction.id !== incoming.id,
      ),
    });
  }

  rename(name: VO.MovementNameType) {
    this.name = name;
  }

  addInstruction(exerciseInstruction: VO.ExerciseInstructionType) {
    this.exerciseInstructions = [...this.exerciseInstructions, exerciseInstruction];
  }

  removeInstruction(exerciseInstructionId: VO.ExerciseInstructionIdType) {
    this.exerciseInstructions = this.exerciseInstructions.filter(
      (exerciseInstruction) => exerciseInstruction.id !== exerciseInstructionId,
    );
  }

  updateInstruction(updated: Omit<VO.ExerciseInstructionType, "exerciseId">) {
    this.exerciseInstructions = this.exerciseInstructions.map((exerciseInstruction) =>
      exerciseInstruction.id === updated.id
        ? {
            ...exerciseInstruction,
            reps: updated.reps,
            sets: updated.sets,
            progression: updated.progression,
            rir: updated.rir,
          }
        : exerciseInstruction,
    );
  }

  changeInstructionExercise(
    exerciseInstructionId: VO.ExerciseInstructionIdType,
    exerciseId: Exercises.VO.ExerciseIdType,
  ) {
    this.exerciseInstructions = this.exerciseInstructions.map((exerciseInstruction) =>
      exerciseInstruction.id === exerciseInstructionId
        ? { ...exerciseInstruction, exerciseId }
        : exerciseInstruction,
    );
  }

  hasInstruction(exerciseInstructionId: VO.ExerciseInstructionIdType) {
    return this.exerciseInstructions.some(
      (exerciseInstruction) => exerciseInstruction.id === exerciseInstructionId,
    );
  }
}
