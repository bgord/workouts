import type * as Exercises from "+exercises";
import * as Invariants from "+plans/invariants";
import type * as VO from "+plans/value-objects";
import { Movement } from "./movement";

export class PlanSection implements VO.PlanSection {
  warmup?: VO.PlanSectionWarmupType;
  cooldown?: VO.PlanSectionCooldownType;
  movements: Array<Movement> = [];

  constructor(
    readonly id: VO.PlanSectionIdType,
    public name: VO.PlanSectionNameType,
  ) {}

  get exerciseInstructions(): ReadonlyArray<VO.ExerciseInstructionType> {
    return this.movements.flatMap((movement) => movement.exerciseInstructions);
  }

  guardRename(name: VO.PlanSectionNameType) {
    Invariants.PlanSectionNameHasChanged.enforce({ current: this.name, incoming: name });
  }

  guardWarmupSet(warmup: VO.PlanSectionWarmupType | undefined) {
    Invariants.PlanSectionWarmupHasChanged.enforce({ current: this.warmup, incoming: warmup });
  }

  guardCooldownSet(cooldown: VO.PlanSectionCooldownType | undefined) {
    Invariants.PlanSectionCooldownHasChanged.enforce({ current: this.cooldown, incoming: cooldown });
  }

  guardInstructionAdd(exerciseInstruction: VO.ExerciseInstructionType) {
    Invariants.PlanSectionExerciseInstructionLimit.enforce({ planSection: this });
    Invariants.PlanSectionExerciseInstructionProgressionIsApplicableForReps.enforce(exerciseInstruction);
    Invariants.PlanSectionExerciseInstructionRirIsApplicableForReps.enforce(exerciseInstruction);
  }

  guardInstructionExists(exerciseInstructionId: VO.ExerciseInstructionIdType) {
    return Invariants.PlanSectionExerciseInstructionExists.enforce({
      exerciseInstruction: this.instruction(exerciseInstructionId),
    }).exerciseInstruction;
  }

  guardInstructionUpdate(exerciseInstruction: VO.ExerciseInstructionType) {
    const current = this.guardInstructionExists(exerciseInstruction.id);
    if (!this.instructionExerciseChanged(exerciseInstruction)) {
      Invariants.PlanSectionExerciseInstructionHasChanged.enforce({ current, incoming: exerciseInstruction });
    }
    Invariants.PlanSectionExerciseInstructionProgressionIsApplicableForReps.enforce(exerciseInstruction);
    Invariants.PlanSectionExerciseInstructionRirIsApplicableForReps.enforce(exerciseInstruction);
  }

  guardInstructionMove(
    exerciseInstructionId: VO.ExerciseInstructionIdType,
    position: VO.ExerciseInstructionPositionType,
  ) {
    this.guardInstructionExists(exerciseInstructionId);
    Invariants.PlanSectionExerciseInstructionPositionInRange.enforce({ planSection: this, position });
    Invariants.PlanSectionExerciseInstructionPositionHasChanged.enforce({
      planSection: this,
      exerciseInstructionId,
      position,
    });
  }

  rename(name: VO.PlanSectionNameType) {
    this.name = name;
  }

  setWarmup(warmup: VO.PlanSectionWarmupType | undefined) {
    this.warmup = warmup;
  }

  setCooldown(cooldown: VO.PlanSectionCooldownType | undefined) {
    this.cooldown = cooldown;
  }

  addInstruction(movementId: VO.MovementIdType, exerciseInstruction: VO.ExerciseInstructionType) {
    const movement = this.movements.find((movement) => movement.id === movementId);

    if (movement) return movement.addInstruction(exerciseInstruction);

    const opened = new Movement(movementId);
    opened.addInstruction(exerciseInstruction);

    this.movements = [...this.movements, opened];
  }

  removeInstruction(exerciseInstructionId: VO.ExerciseInstructionIdType) {
    this.movementOf(exerciseInstructionId)?.removeInstruction(exerciseInstructionId);
    this.movements = this.movements.filter((movement) => movement.exerciseInstructions.length > 0);
  }

  updateInstruction(updated: Omit<VO.ExerciseInstructionType, "exerciseId">) {
    this.movementOf(updated.id)?.updateInstruction(updated);
  }

  changeInstructionExercise(
    exerciseInstructionId: VO.ExerciseInstructionIdType,
    exerciseId: Exercises.VO.ExerciseIdType,
  ) {
    this.movementOf(exerciseInstructionId)?.changeInstructionExercise(exerciseInstructionId, exerciseId);
  }

  moveMovementOf(
    exerciseInstructionId: VO.ExerciseInstructionIdType,
    position: VO.ExerciseInstructionPositionType,
  ) {
    const moved = this.movementOf(exerciseInstructionId);
    const others = this.movements.filter((movement) => movement !== moved);

    if (moved) others.splice(position, 0, moved);

    this.movements = others;
  }

  instructionExerciseChanged(exerciseInstruction: Pick<VO.ExerciseInstructionType, "id" | "exerciseId">) {
    return this.guardInstructionExists(exerciseInstruction.id).exerciseId !== exerciseInstruction.exerciseId;
  }

  instructionPrescriptionChanged(exerciseInstruction: VO.ExerciseInstructionType) {
    return Invariants.PlanSectionExerciseInstructionHasChanged.passes({
      current: this.guardInstructionExists(exerciseInstruction.id),
      incoming: exerciseInstruction,
    });
  }

  private movementOf(exerciseInstructionId: VO.ExerciseInstructionIdType) {
    return this.movements.find((movement) => movement.hasInstruction(exerciseInstructionId));
  }

  private instruction(exerciseInstructionId: VO.ExerciseInstructionIdType) {
    return this.exerciseInstructions.find(
      (exerciseInstruction) => exerciseInstruction.id === exerciseInstructionId,
    );
  }
}
