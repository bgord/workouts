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

  guardMovementAdd(movementName: VO.MovementNameType, exerciseInstruction: VO.ExerciseInstructionType) {
    Invariants.PlanSectionMovementLimit.enforce({ movements: this.movements });
    Invariants.MovementNameIsUniqueForPlanSection.enforce({ movementName, movements: this.movements });
    this.guardPrescription(exerciseInstruction);
  }

  guardMovementExists(movementId: VO.MovementIdType) {
    return Invariants.PlanSectionMovementExists.enforce({ movement: this.movement(movementId) }).movement;
  }

  guardMovementRename(movementId: VO.MovementIdType, movementName: VO.MovementNameType) {
    this.guardMovementExists(movementId).guardRename(movementName);
    Invariants.MovementNameIsUniqueForPlanSection.enforce({
      movementName,
      movements: this.movements.filter((movement) => movement.id !== movementId),
    });
  }

  guardMovementMove(movementId: VO.MovementIdType, position: VO.MovementPositionType) {
    this.guardMovementExists(movementId);
    Invariants.PlanSectionMovementPositionInRange.enforce({ movements: this.movements, position });
    Invariants.PlanSectionMovementPositionHasChanged.enforce({
      movements: this.movements,
      movementId,
      position,
    });
  }

  guardInstructionAdd(exerciseInstruction: VO.ExerciseInstructionType) {
    Invariants.PlanSectionExerciseInstructionLimit.enforce({ planSection: this });
    this.guardPrescription(exerciseInstruction);
  }

  guardMovementInstructionAdd(
    movementId: VO.MovementIdType,
    exerciseInstruction: VO.ExerciseInstructionType,
  ) {
    this.guardMovementExists(movementId).guardInstructionAdd(exerciseInstruction);
    this.guardPrescription(exerciseInstruction);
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
    this.movementOf(exerciseInstruction.id)?.guardInstructionExercise(exerciseInstruction);
    this.guardPrescription(exerciseInstruction);
  }

  guardInstructionRemove(exerciseInstructionId: VO.ExerciseInstructionIdType) {
    this.guardInstructionExists(exerciseInstructionId);
    this.movementOf(exerciseInstructionId)?.guardInstructionRemove();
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

  addMovement(movementId: VO.MovementIdType, movementName?: VO.MovementNameType) {
    this.movements = [...this.movements, new Movement(movementId, movementName)];
  }

  renameMovement(movementId: VO.MovementIdType, movementName: VO.MovementNameType) {
    this.movement(movementId)?.rename(movementName);
  }

  moveMovement(movementId: VO.MovementIdType, position: number) {
    const moved = this.movement(movementId);
    const others = this.movements.filter((movement) => movement !== moved);

    if (moved) others.splice(position, 0, moved);

    this.movements = others;
  }

  removeMovement(movementId: VO.MovementIdType) {
    this.movements = this.movements.filter((movement) => movement.id !== movementId);
  }

  addInstruction(movementId: VO.MovementIdType, exerciseInstruction: VO.ExerciseInstructionType) {
    if (!this.movement(movementId)) this.addMovement(movementId);

    this.movement(movementId)?.addInstruction(exerciseInstruction);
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
    const movement = this.movementOf(exerciseInstructionId);

    if (movement) this.moveMovement(movement.id, position);
  }

  moveMovementInstruction(
    movementId: VO.MovementIdType,
    exerciseInstructionId: VO.ExerciseInstructionIdType,
    position: VO.ExerciseInstructionPositionType,
  ) {
    this.movement(movementId)?.moveInstruction(exerciseInstructionId, position);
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

  private guardPrescription(exerciseInstruction: VO.ExerciseInstructionType) {
    Invariants.PlanSectionExerciseInstructionProgressionIsApplicableForReps.enforce(exerciseInstruction);
    Invariants.PlanSectionExerciseInstructionRirIsApplicableForReps.enforce(exerciseInstruction);
  }

  private movement(movementId: VO.MovementIdType) {
    return this.movements.find((movement) => movement.id === movementId);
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
