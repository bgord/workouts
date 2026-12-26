import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as Plans from "+plans";
import * as mocks from "./mocks";

describe("PlanGetSectionActions", () => {
  test("draft", () => {
    const actions = new Plans.Services.PlanGetSectionActions({
      status: Plans.VO.PlanStatusEnum.draft,
      section: { movements: [mocks.movement], exerciseInstructions: [] },
    });

    expect(actions.calculate()).toEqual({
      movementAdd: mocks.actionAvailable,
      exerciseInstructionAdd: mocks.actionAvailable,
    });
  });

  test("draft - exercise instruction limit", () => {
    const actions = new Plans.Services.PlanGetSectionActions({
      status: Plans.VO.PlanStatusEnum.draft,
      section: {
        movements: [mocks.movement],
        exerciseInstructions: tools.repeat(mocks.exerciseInstruction, 20),
      },
    });

    expect(actions.calculate()).toEqual({
      movementAdd: mocks.actionAvailable,
      exerciseInstructionAdd: {
        available: true,
        enabled: false,
        hints: ["plan.section.exercise.instruction.limit"],
      },
    });
  });

  test("draft - movement limit", () => {
    const actions = new Plans.Services.PlanGetSectionActions({
      status: Plans.VO.PlanStatusEnum.draft,
      section: { movements: tools.repeat(mocks.movement, 20), exerciseInstructions: [] },
    });

    expect(actions.calculate().movementAdd).toEqual({
      available: true,
      enabled: false,
      hints: ["plan.section.movement.limit"],
    });
  });

  test("finalized", () => {
    const actions = new Plans.Services.PlanGetSectionActions({
      status: Plans.VO.PlanStatusEnum.finalized,
      section: {
        movements: [mocks.movement],
        exerciseInstructions: tools.repeat(mocks.exerciseInstruction, 20),
      },
    });

    expect(actions.calculate()).toEqual({
      movementAdd: mocks.actionUnavailable,
      exerciseInstructionAdd: mocks.actionUnavailable,
    });
  });
});
