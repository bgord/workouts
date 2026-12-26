import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Plans from "+plans";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Plan.moveMovementExerciseInstruction", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("PlanIsEditable - archived", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planArchivedHistory, deps);

    expect(() =>
      plan.moveMovementExerciseInstruction(
        mocks.planSectionId,
        mocks.movementId,
        mocks.exerciseInstructionId,
        mocks.anotherExerciseInstructionPosition,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanIsEditable.error);
  });

  test("PlanIsEditable - finalized", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planFinalizedHistory, deps);

    expect(() =>
      plan.moveMovementExerciseInstruction(
        mocks.planSectionId,
        mocks.movementId,
        mocks.exerciseInstructionId,
        mocks.anotherExerciseInstructionPosition,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanIsEditable.error);
  });

  test("PlanBelongsToUser", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithSectionHistory, deps);

    expect(() =>
      plan.moveMovementExerciseInstruction(
        mocks.planSectionId,
        mocks.movementId,
        mocks.exerciseInstructionId,
        mocks.anotherExerciseInstructionPosition,
        mocks.anotherUserId,
      ),
    ).toThrow(Plans.Invariants.PlanBelongsToUser.error);
  });

  test("PlanSectionExists", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithSectionHistory, deps);

    expect(() =>
      plan.moveMovementExerciseInstruction(
        mocks.anotherPlanSectionId,
        mocks.movementId,
        mocks.exerciseInstructionId,
        mocks.anotherExerciseInstructionPosition,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanSectionExists.error);
  });

  test("PlanSectionMovementExists", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithTwoExerciseMovementHistory, deps);

    expect(() =>
      plan.moveMovementExerciseInstruction(
        mocks.planSectionId,
        mocks.anotherMovementId,
        mocks.exerciseInstructionId,
        mocks.anotherExerciseInstructionPosition,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanSectionMovementExists.error);
  });

  test("PlanSectionExerciseInstructionExists - in another movement", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithTwoMovementsHistory, deps);

    expect(() =>
      plan.moveMovementExerciseInstruction(
        mocks.planSectionId,
        mocks.movementId,
        mocks.anotherExerciseInstructionId,
        mocks.anotherExerciseInstructionPosition,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanSectionExerciseInstructionExists.error);
  });

  test("PlanSectionExerciseInstructionPositionInRange", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithTwoMovementsHistory, deps);

    expect(() =>
      plan.moveMovementExerciseInstruction(
        mocks.planSectionId,
        mocks.movementId,
        mocks.exerciseInstructionId,
        mocks.anotherExerciseInstructionPosition,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanSectionExerciseInstructionPositionInRange.error);
  });

  test("PlanSectionExerciseInstructionPositionHasChanged", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithTwoExerciseMovementHistory, deps);

    expect(() =>
      plan.moveMovementExerciseInstruction(
        mocks.planSectionId,
        mocks.movementId,
        mocks.exerciseInstructionId,
        mocks.exerciseInstructionPosition,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanSectionExerciseInstructionPositionHasChanged.error);
  });

  test("happy path", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithTwoExerciseMovementHistory, deps);

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      plan.moveMovementExerciseInstruction(
        mocks.planSectionId,
        mocks.movementId,
        mocks.exerciseInstructionId,
        mocks.anotherExerciseInstructionPosition,
        mocks.userId,
      ),
    );

    expect(plan.pullEvents()).toEqual([mocks.GenericPlanSectionMovementExerciseInstructionMovedEvent]);
    expect<ReadonlyArray<Plans.VO.Movement> | undefined>(plan["sections"][0]?.movements).toEqual([
      {
        ...mocks.movementWithTwoExercises,
        exerciseInstructions: [mocks.otherExerciseInstructionWithAnotherExercise, mocks.exerciseInstruction],
      },
    ]);
  });

  test("happy path - back to the front", async () => {
    const plan = Plans.Aggregates.Plan.build(
      mocks.planId,
      [
        ...mocks.planWithTwoExerciseMovementHistory,
        mocks.GenericPlanSectionMovementExerciseInstructionMovedEvent,
      ],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      plan.moveMovementExerciseInstruction(
        mocks.planSectionId,
        mocks.movementId,
        mocks.exerciseInstructionId,
        mocks.exerciseInstructionPosition,
        mocks.userId,
      ),
    );

    expect(plan.pullEvents()).toEqual([
      {
        ...mocks.GenericPlanSectionMovementExerciseInstructionMovedEvent,
        payload: {
          ...mocks.GenericPlanSectionMovementExerciseInstructionMovedEvent.payload,
          position: mocks.exerciseInstructionPosition,
        },
      },
    ]);
    expect<ReadonlyArray<Plans.VO.Movement> | undefined>(plan["sections"][0]?.movements).toEqual([
      mocks.movementWithTwoExercises,
    ]);
  });
});
