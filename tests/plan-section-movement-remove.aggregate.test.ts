import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Plans from "+plans";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Plan.removeSectionMovement", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("PlanIsEditable - archived", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planArchivedHistory, deps);

    expect(() => plan.removeSectionMovement(mocks.planSectionId, mocks.movementId, mocks.userId)).toThrow(
      Plans.Invariants.PlanIsEditable.error,
    );
  });

  test("PlanIsEditable - finalized", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planFinalizedHistory, deps);

    expect(() => plan.removeSectionMovement(mocks.planSectionId, mocks.movementId, mocks.userId)).toThrow(
      Plans.Invariants.PlanIsEditable.error,
    );
  });

  test("PlanBelongsToUser", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithSectionHistory, deps);

    expect(() =>
      plan.removeSectionMovement(mocks.planSectionId, mocks.movementId, mocks.anotherUserId),
    ).toThrow(Plans.Invariants.PlanBelongsToUser.error);
  });

  test("PlanSectionExists", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithSectionHistory, deps);

    expect(() =>
      plan.removeSectionMovement(mocks.anotherPlanSectionId, mocks.movementId, mocks.userId),
    ).toThrow(Plans.Invariants.PlanSectionExists.error);
  });

  test("PlanSectionMovementExists", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithMovementHistory, deps);

    expect(() =>
      plan.removeSectionMovement(mocks.planSectionId, mocks.anotherMovementId, mocks.userId),
    ).toThrow(Plans.Invariants.PlanSectionMovementExists.error);
  });

  test("happy path", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithTwoMovementsHistory, deps);

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      plan.removeSectionMovement(mocks.planSectionId, mocks.movementId, mocks.userId),
    );

    expect(plan.pullEvents()).toEqual([mocks.GenericPlanSectionMovementRemovedEvent]);
    expect<ReadonlyArray<Plans.VO.Movement> | undefined>(plan["sections"][0]?.movements).toEqual([
      { ...mocks.anotherMovement, name: mocks.anotherMovementName },
    ]);
  });

  test("happy path - the only movement", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithMovementHistory, deps);

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      plan.removeSectionMovement(mocks.planSectionId, mocks.movementId, mocks.userId),
    );

    expect(plan.pullEvents()).toEqual([mocks.GenericPlanSectionMovementRemovedEvent]);
    expect<ReadonlyArray<Plans.VO.Movement> | undefined>(plan["sections"][0]?.movements).toEqual([]);
  });
});
