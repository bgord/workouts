import * as bg from "@bgord/bun";
import * as v from "valibot";
import type * as Queries from "+plans/queries";
import * as VO from "+plans/value-objects";
import { MovementHasOtherExerciseInstructions } from "../invariants/movement-has-other-exercise-instructions";
import { PlanIsEditable } from "../invariants/plan-is-editable";
import { PlanSectionExerciseInstructionPositionHasChanged } from "../invariants/plan-section-exercise-instruction-position-has-changed";
import { PlanSectionExerciseInstructionPositionInRange } from "../invariants/plan-section-exercise-instruction-position-in-range";

type PlanGetExerciseInstructionActionsFacts = {
  status: VO.PlanStatusEnum;
  movement: { exerciseInstructions: ReadonlyArray<Pick<VO.ExerciseInstructionSnapshot, "id">> };
  exerciseInstructionId: VO.ExerciseInstructionIdType;
};

export class PlanGetExerciseInstructionActions {
  constructor(private readonly facts: PlanGetExerciseInstructionActionsFacts) {}

  calculate(): Queries.ExerciseInstructionActions {
    const editable = PlanIsEditable.passes({ status: this.facts.status });
    const reorderable = editable && this.facts.movement.exerciseInstructions.length > 1;

    const current = this.facts.movement.exerciseInstructions.findIndex(
      (exerciseInstruction) => exerciseInstruction.id === this.facts.exerciseInstructionId,
    );

    return {
      update: bg.ActionState.of(editable),
      moveUp: bg.ActionState.of(reorderable, [
        bg.ActionBlocker.from(PlanSectionExerciseInstructionPositionHasChanged, {
          planSection: this.facts.movement,
          exerciseInstructionId: this.facts.exerciseInstructionId,
          position: v.parse(VO.ExerciseInstructionPosition, Math.max(current - 1, 0)),
        }),
      ]),
      moveDown: bg.ActionState.of(reorderable, [
        bg.ActionBlocker.from(PlanSectionExerciseInstructionPositionInRange, {
          planSection: this.facts.movement,
          position: v.parse(VO.ExerciseInstructionPosition, current + 1),
        }),
      ]),
      remove: bg.ActionState.of(editable && MovementHasOtherExerciseInstructions.passes(this.facts.movement)),
    };
  }
}
