import * as bg from "@bgord/bun";
import type * as VO from "+plans/value-objects";

class PlanHasSectionsError extends Error {}

type PlanHasSectionsConfigType = {
  planSections: ReadonlyArray<Pick<VO.PlanSection, "id">>;
};

class PlanHasSectionsFactory extends bg.Invariant<PlanHasSectionsConfigType> {
  passes(config: PlanHasSectionsConfigType) {
    return config.planSections.length > 0;
  }

  message = "plan.has.sections";
  error = PlanHasSectionsError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const PlanHasSections = new PlanHasSectionsFactory();
