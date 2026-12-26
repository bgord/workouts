import * as bg from "@bgord/bun";
import * as v from "valibot";
import type * as Queries from "+plans/queries";
import * as VO from "+plans/value-objects";
import { MovementExerciseInstructionLimit } from "../invariants/movement-exercise-instruction-limit";
import { PlanIsEditable } from "../invariants/plan-is-editable";
import { PlanSectionMovementPositionHasChanged } from "../invariants/plan-section-movement-position-has-changed";
import { PlanSectionMovementPositionInRange } from "../invariants/plan-section-movement-position-in-range";

type PlanGetMovementActionsFacts = {
  status: VO.PlanStatusEnum;
  movements: ReadonlyArray<Pick<VO.Movement, "id">>;
  movement: Pick<VO.Movement, "id"> & {
    exerciseInstructions: ReadonlyArray<Pick<VO.ExerciseInstructionType, "id">>;
  };
};

export class PlanGetMovementActions {
  constructor(private readonly facts: PlanGetMovementActionsFacts) {}

  calculate(): Queries.MovementActions {
    const { movements, movement } = this.facts;
    const editable = PlanIsEditable.passes({ status: this.facts.status });
    const reorderable = editable && movements.length > 1;
    const current = movements.findIndex(({ id }) => id === movement.id);

    return {
      rename: bg.ActionState.of(editable),
      moveUp: bg.ActionState.of(reorderable, [
        bg.ActionBlocker.from(PlanSectionMovementPositionHasChanged, {
          movements,
          movementId: movement.id,
          position: v.parse(VO.MovementPosition, Math.max(current - 1, 0)),
        }),
      ]),
      moveDown: bg.ActionState.of(reorderable, [
        bg.ActionBlocker.from(PlanSectionMovementPositionInRange, {
          movements,
          position: v.parse(VO.MovementPosition, current + 1),
        }),
      ]),
      remove: bg.ActionState.of(editable),
      exerciseInstructionAdd: bg.ActionState.of(editable, [
        bg.ActionBlocker.from(MovementExerciseInstructionLimit, {
          exerciseInstructions: movement.exerciseInstructions,
        }),
      ]),
    };
  }
}
