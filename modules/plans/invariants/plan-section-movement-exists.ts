import * as bg from "@bgord/bun";
import type * as VO from "+plans/value-objects";

class PlanSectionMovementExistsError extends Error {}

type PlanSectionMovementExistsConfigType = { movement: Pick<VO.Movement, "id"> | undefined };
type PlanSectionMovementExistsPassedConfigType = { movement: Pick<VO.Movement, "id"> };

class PlanSectionMovementExistsFactory extends bg.Invariant<
  PlanSectionMovementExistsConfigType,
  PlanSectionMovementExistsPassedConfigType
> {
  passes(config: PlanSectionMovementExistsConfigType) {
    return config.movement !== undefined;
  }

  message = "plan.section.movement.exists";
  error = PlanSectionMovementExistsError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const PlanSectionMovementExists = new PlanSectionMovementExistsFactory();
