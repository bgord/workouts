import { describe, expect, test } from "bun:test";
import * as Plans from "+plans";
import * as mocks from "./mocks";

describe("PlanGetExerciseInstructionActions", () => {
  test("draft - first", () => {
    const actions = new Plans.Services.PlanGetExerciseInstructionActions({
      status: Plans.VO.PlanStatusEnum.draft,
      movement: mocks.movementWithTwoExercises,
      exerciseInstructionId: mocks.exerciseInstruction.id,
    });

    expect(actions.calculate()).toEqual({
      update: mocks.actionAvailable,
      moveUp: {
        available: true,
        enabled: false,
        hints: ["plan.section.exercise.instruction.position.has.changed"],
      },
      moveDown: mocks.actionAvailable,
      remove: mocks.actionAvailable,
    });
  });

  test("draft - last", () => {
    const actions = new Plans.Services.PlanGetExerciseInstructionActions({
      status: Plans.VO.PlanStatusEnum.draft,
      movement: mocks.movementWithTwoExercises,
      exerciseInstructionId: mocks.otherExerciseInstructionWithAnotherExercise.id,
    });

    expect(actions.calculate()).toEqual({
      update: mocks.actionAvailable,
      moveUp: mocks.actionAvailable,
      moveDown: {
        available: true,
        enabled: false,
        hints: ["plan.section.exercise.instruction.position.in.range"],
      },
      remove: mocks.actionAvailable,
    });
  });

  test("draft - single", () => {
    const actions = new Plans.Services.PlanGetExerciseInstructionActions({
      status: Plans.VO.PlanStatusEnum.draft,
      movement: mocks.movement,
      exerciseInstructionId: mocks.exerciseInstruction.id,
    });

    expect(actions.calculate()).toEqual({
      update: mocks.actionAvailable,
      moveUp: mocks.actionUnavailable,
      moveDown: mocks.actionUnavailable,
      remove: mocks.actionUnavailable,
    });
  });

  test("finalized", () => {
    const actions = new Plans.Services.PlanGetExerciseInstructionActions({
      status: Plans.VO.PlanStatusEnum.finalized,
      movement: mocks.movementWithTwoExercises,
      exerciseInstructionId: mocks.exerciseInstruction.id,
    });

    expect(actions.calculate()).toEqual({
      update: mocks.actionUnavailable,
      moveUp: mocks.actionUnavailable,
      moveDown: mocks.actionUnavailable,
      remove: mocks.actionUnavailable,
    });
  });
});
