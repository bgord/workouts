import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as Plans from "+plans";
import * as mocks from "./mocks";

describe("PlanGetSectionActions", () => {
  test("draft", () => {
    const actions = new Plans.Services.PlanGetSectionActions({
      status: Plans.VO.PlanStatusEnum.draft,
      movements: [mocks.movement],
    });

    expect(actions.calculate()).toEqual({ movementAdd: mocks.actionAvailable });
  });

  test("draft - movement limit", () => {
    const actions = new Plans.Services.PlanGetSectionActions({
      status: Plans.VO.PlanStatusEnum.draft,
      movements: tools.repeat(mocks.movement, 20),
    });

    expect(actions.calculate()).toEqual({
      movementAdd: { available: true, enabled: false, hints: ["plan.section.movement.limit"] },
    });
  });

  test("finalized", () => {
    const actions = new Plans.Services.PlanGetSectionActions({
      status: Plans.VO.PlanStatusEnum.finalized,
      movements: tools.repeat(mocks.movement, 20),
    });

    expect(actions.calculate()).toEqual({ movementAdd: mocks.actionUnavailable });
  });
});
