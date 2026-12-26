import * as bg from "@bgord/bun";
import type * as Queries from "+plans/queries";
import type * as VO from "+plans/value-objects";
import { PlanIsEditable } from "../invariants/plan-is-editable";
import { PlanSectionExerciseInstructionLimit } from "../invariants/plan-section-exercise-instruction-limit";
import { PlanSectionMovementLimit } from "../invariants/plan-section-movement-limit";

type PlanGetSectionActionsFacts = {
  status: VO.PlanStatusEnum;
  section: {
    movements: ReadonlyArray<Pick<VO.Movement, "id">>;
    exerciseInstructions: ReadonlyArray<Pick<VO.ExerciseInstructionSnapshot, "id">>;
  };
};

export class PlanGetSectionActions {
  constructor(private readonly facts: PlanGetSectionActionsFacts) {}

  calculate(): Queries.PlanSectionActions {
    const editable = PlanIsEditable.passes({ status: this.facts.status });

    return {
      movementAdd: bg.ActionState.of(editable, [
        bg.ActionBlocker.from(PlanSectionMovementLimit, { movements: this.facts.section.movements }),
      ]),
      exerciseInstructionAdd: bg.ActionState.of(editable, [
        bg.ActionBlocker.from(PlanSectionExerciseInstructionLimit, { planSection: this.facts.section }),
      ]),
    };
  }
}
