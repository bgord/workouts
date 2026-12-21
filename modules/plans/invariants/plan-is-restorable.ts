import * as bg from "@bgord/bun";
import * as VO from "+plans/value-objects";

class PlanIsRestorableError extends Error {}

type PlanIsRestorableConfigType = { status: VO.PlanStatusEnum };

class PlanIsRestorableFactory extends bg.Invariant<PlanIsRestorableConfigType> {
  passes(config: PlanIsRestorableConfigType) {
    return VO.PlanStatusEnum.archived === config.status;
  }

  message = "plan.is.restorable";
  error = PlanIsRestorableError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const PlanIsRestorable = new PlanIsRestorableFactory();
