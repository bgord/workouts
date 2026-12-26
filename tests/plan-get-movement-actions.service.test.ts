import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as Plans from "+plans";
import * as mocks from "./mocks";

describe("PlanGetMovementActions", () => {
  test("draft - first", () => {
    const actions = new Plans.Services.PlanGetMovementActions({
      status: Plans.VO.PlanStatusEnum.draft,
      movements: [mocks.movement, mocks.anotherMovement],
      movement: mocks.movement,
    });

    expect(actions.calculate()).toEqual({
      rename: mocks.actionAvailable,
      moveUp: { available: true, enabled: false, hints: ["plan.section.movement.position.has.changed"] },
      moveDown: mocks.actionAvailable,
      remove: mocks.actionAvailable,
      exerciseInstructionAdd: mocks.actionAvailable,
    });
  });

  test("draft - last", () => {
    const actions = new Plans.Services.PlanGetMovementActions({
      status: Plans.VO.PlanStatusEnum.draft,
      movements: [mocks.movement, mocks.anotherMovement],
      movement: mocks.anotherMovement,
    });

    expect(actions.calculate()).toEqual({
      rename: mocks.actionAvailable,
      moveUp: mocks.actionAvailable,
      moveDown: { available: true, enabled: false, hints: ["plan.section.movement.position.in.range"] },
      remove: mocks.actionAvailable,
      exerciseInstructionAdd: mocks.actionAvailable,
    });
  });

  test("draft - single", () => {
    const actions = new Plans.Services.PlanGetMovementActions({
      status: Plans.VO.PlanStatusEnum.draft,
      movements: [mocks.movement],
      movement: mocks.movement,
    });

    expect(actions.calculate()).toEqual({
      rename: mocks.actionAvailable,
      moveUp: mocks.actionUnavailable,
      moveDown: mocks.actionUnavailable,
      remove: mocks.actionAvailable,
      exerciseInstructionAdd: mocks.actionAvailable,
    });
  });

  test("draft - exercise instruction limit", () => {
    const actions = new Plans.Services.PlanGetMovementActions({
      status: Plans.VO.PlanStatusEnum.draft,
      movements: [mocks.movement],
      movement: { ...mocks.movement, exerciseInstructions: tools.repeat(mocks.exerciseInstruction, 5) },
    });

    expect(actions.calculate()).toEqual({
      rename: mocks.actionAvailable,
      moveUp: mocks.actionUnavailable,
      moveDown: mocks.actionUnavailable,
      remove: mocks.actionAvailable,
      exerciseInstructionAdd: {
        available: true,
        enabled: false,
        hints: ["movement.exercise.instruction.limit"],
      },
    });
  });

  test("finalized", () => {
    const actions = new Plans.Services.PlanGetMovementActions({
      status: Plans.VO.PlanStatusEnum.finalized,
      movements: [mocks.movement, mocks.anotherMovement],
      movement: mocks.movement,
    });

    expect(actions.calculate()).toEqual({
      rename: mocks.actionUnavailable,
      moveUp: mocks.actionUnavailable,
      moveDown: mocks.actionUnavailable,
      remove: mocks.actionUnavailable,
      exerciseInstructionAdd: mocks.actionUnavailable,
    });
  });
});
