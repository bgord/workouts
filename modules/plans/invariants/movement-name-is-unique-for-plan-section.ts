import * as bg from "@bgord/bun";
import type * as VO from "+plans/value-objects";

class MovementNameIsUniqueForPlanSectionError extends Error {}

type MovementNameIsUniqueForPlanSectionConfigType = {
  movementName: VO.MovementNameType;
  movements: ReadonlyArray<Pick<VO.Movement, "name">>;
};

class MovementNameIsUniqueForPlanSectionFactory extends bg.Invariant<MovementNameIsUniqueForPlanSectionConfigType> {
  passes(config: MovementNameIsUniqueForPlanSectionConfigType) {
    const name = config.movementName.toLowerCase();

    return !config.movements.some((movement) => movement.name?.toLowerCase() === name);
  }

  message = "movement.name.is.unique.for.plan.section";
  error = MovementNameIsUniqueForPlanSectionError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const MovementNameIsUniqueForPlanSection = new MovementNameIsUniqueForPlanSectionFactory();
