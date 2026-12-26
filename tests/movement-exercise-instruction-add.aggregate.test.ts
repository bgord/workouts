import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Plans from "+plans";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Plan.addMovementExerciseInstruction", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("PlanIsEditable - archived", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planArchivedHistory, deps);

    expect(() =>
      plan.addMovementExerciseInstruction(
        mocks.planSectionId,
        mocks.movementId,
        mocks.otherExerciseInstructionWithAnotherExercise,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanIsEditable.error);
  });

  test("PlanIsEditable - finalized", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planFinalizedHistory, deps);

    expect(() =>
      plan.addMovementExerciseInstruction(
        mocks.planSectionId,
        mocks.movementId,
        mocks.otherExerciseInstructionWithAnotherExercise,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanIsEditable.error);
  });

  test("PlanBelongsToUser", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithSectionHistory, deps);

    expect(() =>
      plan.addMovementExerciseInstruction(
        mocks.planSectionId,
        mocks.movementId,
        mocks.otherExerciseInstructionWithAnotherExercise,
        mocks.anotherUserId,
      ),
    ).toThrow(Plans.Invariants.PlanBelongsToUser.error);
  });

  test("PlanSectionExists", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithSectionHistory, deps);

    expect(() =>
      plan.addMovementExerciseInstruction(
        mocks.anotherPlanSectionId,
        mocks.movementId,
        mocks.otherExerciseInstructionWithAnotherExercise,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanSectionExists.error);
  });

  test("PlanSectionMovementExists", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithMovementHistory, deps);

    expect(() =>
      plan.addMovementExerciseInstruction(
        mocks.planSectionId,
        mocks.anotherMovementId,
        mocks.otherExerciseInstructionWithAnotherExercise,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanSectionMovementExists.error);
  });

  test("MovementExerciseInstructionLimit", async () => {
    const plan = Plans.Aggregates.Plan.build(
      mocks.planId,
      [
        ...mocks.planWithMovementHistory,
        ...tools.repeat(mocks.GenericPlanSectionExerciseInstructionAddedEvent, 4),
      ],
      deps,
    );

    expect(() =>
      plan.addMovementExerciseInstruction(
        mocks.planSectionId,
        mocks.movementId,
        mocks.otherExerciseInstructionWithAnotherExercise,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.MovementExerciseInstructionLimit.error);
  });

  test("MovementExerciseIsUnique", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithMovementHistory, deps);

    expect(() =>
      plan.addMovementExerciseInstruction(
        mocks.planSectionId,
        mocks.movementId,
        mocks.otherExerciseInstruction,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.MovementExerciseIsUnique.error);
  });

  test("PlanSectionExerciseInstructionProgressionIsApplicableForReps", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithTwoMovementsHistory, deps);

    expect(() =>
      plan.addMovementExerciseInstruction(
        mocks.planSectionId,
        mocks.movementId,
        { ...mocks.amrapDoubleProgressionExerciseInstruction, exerciseId: mocks.anotherExerciseId },
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanSectionExerciseInstructionProgressionIsApplicableForReps.error);
  });

  test("PlanSectionExerciseInstructionRirIsApplicableForReps", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithTwoMovementsHistory, deps);

    expect(() =>
      plan.addMovementExerciseInstruction(
        mocks.planSectionId,
        mocks.movementId,
        { ...mocks.amrapRirExerciseInstruction, exerciseId: mocks.anotherExerciseId },
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanSectionExerciseInstructionRirIsApplicableForReps.error);
  });

  test("happy path", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithMovementHistory, deps);

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      plan.addMovementExerciseInstruction(
        mocks.planSectionId,
        mocks.movementId,
        mocks.otherExerciseInstructionWithAnotherExercise,
        mocks.userId,
      ),
    );

    expect(plan.pullEvents()).toEqual([mocks.GenericMovementExerciseInstructionAddedEvent]);
    expect<ReadonlyArray<Plans.VO.Movement> | undefined>(plan["sections"][0]?.movements).toEqual([
      mocks.movementWithTwoExercises,
    ]);
  });

  test("happy path - unnamed movement", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithExerciseInstructionHistory, deps);

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      plan.addMovementExerciseInstruction(
        mocks.planSectionId,
        mocks.movementId,
        mocks.otherExerciseInstructionWithAnotherExercise,
        mocks.userId,
      ),
    );

    expect(plan.pullEvents()).toEqual([mocks.GenericMovementExerciseInstructionAddedEvent]);
    expect<ReadonlyArray<Plans.VO.Movement> | undefined>(plan["sections"][0]?.movements).toEqual([
      { ...mocks.movementWithTwoExercises, name: undefined },
    ]);
  });

  test("happy path - at the limit", async () => {
    const plan = Plans.Aggregates.Plan.build(
      mocks.planId,
      [
        ...mocks.planWithMovementHistory,
        ...tools.repeat(mocks.GenericPlanSectionExerciseInstructionAddedEvent, 3),
      ],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      plan.addMovementExerciseInstruction(
        mocks.planSectionId,
        mocks.movementId,
        mocks.otherExerciseInstructionWithAnotherExercise,
        mocks.userId,
      ),
    );

    expect(plan.pullEvents()).toEqual([mocks.GenericMovementExerciseInstructionAddedEvent]);
  });
});
