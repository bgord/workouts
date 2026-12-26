import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Plans from "+plans";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Plan.moveSectionMovement", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("PlanIsEditable - archived", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planArchivedHistory, deps);

    expect(() =>
      plan.moveSectionMovement(
        mocks.planSectionId,
        mocks.movementId,
        mocks.anotherMovementPosition,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanIsEditable.error);
  });

  test("PlanIsEditable - finalized", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planFinalizedHistory, deps);

    expect(() =>
      plan.moveSectionMovement(
        mocks.planSectionId,
        mocks.movementId,
        mocks.anotherMovementPosition,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanIsEditable.error);
  });

  test("PlanBelongsToUser", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithSectionHistory, deps);

    expect(() =>
      plan.moveSectionMovement(
        mocks.planSectionId,
        mocks.movementId,
        mocks.anotherMovementPosition,
        mocks.anotherUserId,
      ),
    ).toThrow(Plans.Invariants.PlanBelongsToUser.error);
  });

  test("PlanSectionExists", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithSectionHistory, deps);

    expect(() =>
      plan.moveSectionMovement(
        mocks.anotherPlanSectionId,
        mocks.movementId,
        mocks.anotherMovementPosition,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanSectionExists.error);
  });

  test("PlanSectionMovementExists", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithMovementHistory, deps);

    expect(() =>
      plan.moveSectionMovement(
        mocks.planSectionId,
        mocks.anotherMovementId,
        mocks.movementPosition,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanSectionMovementExists.error);
  });

  test("PlanSectionMovementPositionInRange", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithMovementHistory, deps);

    expect(() =>
      plan.moveSectionMovement(
        mocks.planSectionId,
        mocks.movementId,
        mocks.anotherMovementPosition,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanSectionMovementPositionInRange.error);
  });

  test("PlanSectionMovementPositionInRange - beyond the end", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithMovementHistory, deps);

    expect(() =>
      plan.moveSectionMovement(
        mocks.planSectionId,
        mocks.movementId,
        mocks.beyondMovementPosition,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanSectionMovementPositionInRange.error);
  });

  test("PlanSectionMovementPositionHasChanged", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithTwoMovementsHistory, deps);

    expect(() =>
      plan.moveSectionMovement(mocks.planSectionId, mocks.movementId, mocks.movementPosition, mocks.userId),
    ).toThrow(Plans.Invariants.PlanSectionMovementPositionHasChanged.error);
  });

  test("happy path", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithTwoMovementsHistory, deps);

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      plan.moveSectionMovement(
        mocks.planSectionId,
        mocks.movementId,
        mocks.anotherMovementPosition,
        mocks.userId,
      ),
    );

    expect(plan.pullEvents()).toEqual([mocks.GenericPlanSectionMovementMovedEvent]);
    expect<ReadonlyArray<Plans.VO.Movement> | undefined>(plan["sections"][0]?.movements).toEqual([
      { ...mocks.anotherMovement, name: mocks.anotherMovementName },
      { ...mocks.movement, name: mocks.movementName },
    ]);
  });

  test("happy path - back to the front", async () => {
    const plan = Plans.Aggregates.Plan.build(
      mocks.planId,
      [...mocks.planWithTwoMovementsHistory, mocks.GenericPlanSectionMovementMovedEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      plan.moveSectionMovement(mocks.planSectionId, mocks.movementId, mocks.movementPosition, mocks.userId),
    );

    expect(plan.pullEvents()).toEqual([
      {
        ...mocks.GenericPlanSectionMovementMovedEvent,
        payload: { ...mocks.GenericPlanSectionMovementMovedEvent.payload, position: mocks.movementPosition },
      },
    ]);
    expect<ReadonlyArray<Plans.VO.Movement> | undefined>(plan["sections"][0]?.movements).toEqual([
      { ...mocks.movement, name: mocks.movementName },
      { ...mocks.anotherMovement, name: mocks.anotherMovementName },
    ]);
  });

  test("replay - exercise instruction moved moves its movement", () => {
    const plan = Plans.Aggregates.Plan.build(
      mocks.planId,
      [...mocks.planWithTwoMovementsHistory, mocks.GenericPlanSectionExerciseInstructionMovedEvent],
      deps,
    );

    expect(plan["sections"][0]?.movements.map((movement) => movement.id)).toEqual([
      mocks.anotherMovementId,
      mocks.movementId,
    ]);
  });
});
