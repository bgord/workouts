import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Plans from "+plans";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Plan.renameSectionMovement", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("PlanIsEditable - archived", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planArchivedHistory, deps);

    expect(() =>
      plan.renameSectionMovement(
        mocks.planSectionId,
        mocks.movementId,
        mocks.anotherMovementName,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanIsEditable.error);
  });

  test("PlanIsEditable - finalized", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planFinalizedHistory, deps);

    expect(() =>
      plan.renameSectionMovement(
        mocks.planSectionId,
        mocks.movementId,
        mocks.anotherMovementName,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanIsEditable.error);
  });

  test("PlanBelongsToUser", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithSectionHistory, deps);

    expect(() =>
      plan.renameSectionMovement(
        mocks.planSectionId,
        mocks.movementId,
        mocks.anotherMovementName,
        mocks.anotherUserId,
      ),
    ).toThrow(Plans.Invariants.PlanBelongsToUser.error);
  });

  test("PlanSectionExists", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithSectionHistory, deps);

    expect(() =>
      plan.renameSectionMovement(
        mocks.anotherPlanSectionId,
        mocks.movementId,
        mocks.anotherMovementName,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanSectionExists.error);
  });

  test("PlanSectionMovementExists", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithMovementHistory, deps);

    expect(() =>
      plan.renameSectionMovement(
        mocks.planSectionId,
        mocks.anotherMovementId,
        mocks.anotherMovementName,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanSectionMovementExists.error);
  });

  test("MovementNameHasChanged", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithMovementHistory, deps);

    expect(() =>
      plan.renameSectionMovement(mocks.planSectionId, mocks.movementId, mocks.movementName, mocks.userId),
    ).toThrow(Plans.Invariants.MovementNameHasChanged.error);
  });

  test("MovementNameIsUniqueForPlanSection", async () => {
    const plan = Plans.Aggregates.Plan.build(
      mocks.planId,
      [
        ...mocks.planWithMovementHistory,
        {
          ...mocks.GenericPlanSectionMovementAddedEvent,
          payload: {
            ...mocks.GenericPlanSectionMovementAddedEvent.payload,
            movementId: mocks.anotherMovementId,
            movementName: mocks.anotherMovementName,
          },
        },
      ],
      deps,
    );

    expect(() =>
      plan.renameSectionMovement(
        mocks.planSectionId,
        mocks.movementId,
        mocks.anotherMovementName,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.MovementNameIsUniqueForPlanSection.error);
  });

  test("happy path", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithMovementHistory, deps);

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      plan.renameSectionMovement(
        mocks.planSectionId,
        mocks.movementId,
        mocks.anotherMovementName,
        mocks.userId,
      ),
    );

    expect(plan.pullEvents()).toEqual([mocks.GenericPlanSectionMovementRenamedEvent]);
    expect<ReadonlyArray<Plans.VO.Movement> | undefined>(plan["sections"][0]?.movements).toEqual([
      { ...mocks.movement, name: mocks.anotherMovementName },
    ]);
  });

  test("happy path - unnamed movement", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithExerciseInstructionHistory, deps);

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      plan.renameSectionMovement(
        mocks.planSectionId,
        mocks.movementId,
        mocks.anotherMovementName,
        mocks.userId,
      ),
    );

    expect(plan.pullEvents()).toEqual([mocks.GenericPlanSectionMovementRenamedEvent]);
    expect<ReadonlyArray<Plans.VO.Movement> | undefined>(plan["sections"][0]?.movements).toEqual([
      { ...mocks.movement, name: mocks.anotherMovementName },
    ]);
  });

  test("happy path - case only", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithMovementHistory, deps);

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      plan.renameSectionMovement(
        mocks.planSectionId,
        mocks.movementId,
        mocks.movementNameLowercase,
        mocks.userId,
      ),
    );

    expect(plan.pullEvents()).toEqual([
      {
        ...mocks.GenericPlanSectionMovementRenamedEvent,
        payload: {
          ...mocks.GenericPlanSectionMovementRenamedEvent.payload,
          movementName: mocks.movementNameLowercase,
        },
      },
    ]);
    expect<ReadonlyArray<Plans.VO.Movement> | undefined>(plan["sections"][0]?.movements).toEqual([
      { ...mocks.movement, name: mocks.movementNameLowercase },
    ]);
  });
});
