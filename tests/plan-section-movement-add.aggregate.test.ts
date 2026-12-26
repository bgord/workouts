import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Plans from "+plans";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Plan.addSectionMovement", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("PlanIsEditable - archived", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planArchivedHistory, deps);

    expect(() =>
      plan.addSectionMovement(
        mocks.planSectionId,
        mocks.movementId,
        mocks.movementName,
        mocks.exerciseInstruction,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanIsEditable.error);
  });

  test("PlanIsEditable - finalized", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planFinalizedHistory, deps);

    expect(() =>
      plan.addSectionMovement(
        mocks.planSectionId,
        mocks.movementId,
        mocks.movementName,
        mocks.exerciseInstruction,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanIsEditable.error);
  });

  test("PlanBelongsToUser", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithSectionHistory, deps);

    expect(() =>
      plan.addSectionMovement(
        mocks.planSectionId,
        mocks.movementId,
        mocks.movementName,
        mocks.exerciseInstruction,
        mocks.anotherUserId,
      ),
    ).toThrow(Plans.Invariants.PlanBelongsToUser.error);
  });

  test("PlanSectionExists", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithSectionHistory, deps);

    expect(() =>
      plan.addSectionMovement(
        mocks.anotherPlanSectionId,
        mocks.movementId,
        mocks.movementName,
        mocks.exerciseInstruction,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanSectionExists.error);
  });

  test("PlanSectionMovementLimit", async () => {
    const plan = Plans.Aggregates.Plan.build(
      mocks.planId,
      [...mocks.planWithSectionHistory, ...tools.repeat(mocks.GenericPlanSectionMovementAddedEvent, 20)],
      deps,
    );

    expect(() =>
      plan.addSectionMovement(
        mocks.planSectionId,
        mocks.anotherMovementId,
        mocks.anotherMovementName,
        mocks.exerciseInstruction,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanSectionMovementLimit.error);
  });

  test("MovementNameIsUniqueForPlanSection", async () => {
    const plan = Plans.Aggregates.Plan.build(
      mocks.planId,
      [...mocks.planWithSectionHistory, mocks.GenericPlanSectionMovementAddedEvent],
      deps,
    );

    expect(() =>
      plan.addSectionMovement(
        mocks.planSectionId,
        mocks.anotherMovementId,
        mocks.movementName,
        mocks.exerciseInstruction,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.MovementNameIsUniqueForPlanSection.error);
  });

  test("MovementNameIsUniqueForPlanSection - case insensitive", async () => {
    const plan = Plans.Aggregates.Plan.build(
      mocks.planId,
      [...mocks.planWithSectionHistory, mocks.GenericPlanSectionMovementAddedEvent],
      deps,
    );

    expect(() =>
      plan.addSectionMovement(
        mocks.planSectionId,
        mocks.anotherMovementId,
        mocks.movementNameLowercase,
        mocks.exerciseInstruction,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.MovementNameIsUniqueForPlanSection.error);
  });

  test("PlanSectionExerciseInstructionProgressionIsApplicableForReps", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithSectionHistory, deps);

    expect(() =>
      plan.addSectionMovement(
        mocks.planSectionId,
        mocks.movementId,
        mocks.movementName,
        mocks.amrapDoubleProgressionExerciseInstruction,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanSectionExerciseInstructionProgressionIsApplicableForReps.error);
  });

  test("PlanSectionExerciseInstructionRirIsApplicableForReps", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithSectionHistory, deps);

    expect(() =>
      plan.addSectionMovement(
        mocks.planSectionId,
        mocks.movementId,
        mocks.movementName,
        mocks.amrapRirExerciseInstruction,
        mocks.userId,
      ),
    ).toThrow(Plans.Invariants.PlanSectionExerciseInstructionRirIsApplicableForReps.error);
  });

  test("happy path", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithSectionHistory, deps);

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      plan.addSectionMovement(
        mocks.planSectionId,
        mocks.movementId,
        mocks.movementName,
        mocks.exerciseInstruction,
        mocks.userId,
      ),
    );

    expect(plan.pullEvents()).toEqual([
      mocks.GenericPlanSectionMovementAddedEvent,
      mocks.GenericPlanSectionExerciseInstructionAddedEvent,
    ]);
    expect<Array<Plans.VO.PlanSection>>(plan["sections"]).toEqual([
      {
        id: mocks.planSectionId,
        name: mocks.planSectionName,
        movements: [{ ...mocks.movement, name: mocks.movementName }],
      },
    ]);
  });

  test("happy path - amrap", async () => {
    const plan = Plans.Aggregates.Plan.build(mocks.planId, mocks.planWithSectionHistory, deps);

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      plan.addSectionMovement(
        mocks.planSectionId,
        mocks.movementId,
        mocks.movementName,
        mocks.amrapExerciseInstruction,
        mocks.userId,
      ),
    );

    expect(plan["sections"][0]?.movements[0]?.exerciseInstructions).toEqual([mocks.amrapExerciseInstruction]);
  });

  test("happy path - next to an unnamed movement, at the limit", async () => {
    const plan = Plans.Aggregates.Plan.build(
      mocks.planId,
      [
        ...mocks.planWithExerciseInstructionHistory,
        ...tools.repeat(
          {
            ...mocks.GenericPlanSectionMovementAddedEvent,
            payload: {
              ...mocks.GenericPlanSectionMovementAddedEvent.payload,
              movementName: mocks.anotherMovementName,
            },
          },
          18,
        ),
      ],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      plan.addSectionMovement(
        mocks.planSectionId,
        mocks.anotherMovementId,
        mocks.movementName,
        mocks.otherExerciseInstruction,
        mocks.userId,
      ),
    );

    expect(plan["sections"][0]?.movements).toHaveLength(20);
    expect<Plans.VO.Movement | undefined>(plan["sections"][0]?.movements.at(-1)).toEqual({
      ...mocks.anotherMovement,
      name: mocks.movementName,
    });
  });
});
