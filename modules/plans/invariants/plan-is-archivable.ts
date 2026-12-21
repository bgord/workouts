import * as bg from "@bgord/bun";
import * as VO from "+plans/value-objects";

class PlanIsArchivableError extends Error {}

type PlanIsArchivableConfigType = { status: VO.PlanStatusEnum };

class PlanIsArchivableFactory extends bg.Invariant<PlanIsArchivableConfigType> {
  passes(config: PlanIsArchivableConfigType) {
    return [VO.PlanStatusEnum.draft, VO.PlanStatusEnum.finalized].includes(config.status);
  }

  message = "plan.is.archivable";
  error = PlanIsArchivableError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const PlanIsArchivable = new PlanIsArchivableFactory();
