import * as bg from "@bgord/bun";
import * as VO from "+plans/value-objects";

class PlanSectionMovementLimitError extends Error {}

type PlanSectionMovementLimitConfigType = { movements: ReadonlyArray<Pick<VO.Movement, "id">> };

class PlanSectionMovementLimitFactory extends bg.Invariant<PlanSectionMovementLimitConfigType> {
  passes(config: PlanSectionMovementLimitConfigType) {
    return config.movements.length < VO.PlanSectionMovementLimitMax;
  }

  message = "plan.section.movement.limit";
  error = PlanSectionMovementLimitError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const PlanSectionMovementLimit = new PlanSectionMovementLimitFactory();
