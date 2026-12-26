import * as bg from "@bgord/bun";
import type * as VO from "+plans/value-objects";

class PlanSectionMovementPositionInRangeError extends Error {}

type PlanSectionMovementPositionInRangeConfigType = {
  movements: ReadonlyArray<Pick<VO.Movement, "id">>;
  position: VO.MovementPositionType;
};

class PlanSectionMovementPositionInRangeFactory extends bg.Invariant<PlanSectionMovementPositionInRangeConfigType> {
  passes(config: PlanSectionMovementPositionInRangeConfigType) {
    return config.position < config.movements.length;
  }

  message = "plan.section.movement.position.in.range";
  error = PlanSectionMovementPositionInRangeError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const PlanSectionMovementPositionInRange = new PlanSectionMovementPositionInRangeFactory();
