import * as bg from "@bgord/bun";
import type * as VO from "+plans/value-objects";

class PlanSectionMovementPositionHasChangedError extends Error {}

type PlanSectionMovementPositionHasChangedConfigType = {
  movements: ReadonlyArray<Pick<VO.Movement, "id">>;
  movementId: VO.MovementIdType;
  position: VO.MovementPositionType;
};

class PlanSectionMovementPositionHasChangedFactory extends bg.Invariant<PlanSectionMovementPositionHasChangedConfigType> {
  passes(config: PlanSectionMovementPositionHasChangedConfigType) {
    const current = config.movements.findIndex((movement) => movement.id === config.movementId);

    return current !== config.position;
  }

  message = "plan.section.movement.position.has.changed";
  error = PlanSectionMovementPositionHasChangedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const PlanSectionMovementPositionHasChanged = new PlanSectionMovementPositionHasChangedFactory();
