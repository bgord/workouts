import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Plans from "+plans";
import { bootstrap } from "+infra/bootstrap";
import { PlanMovementNames } from "../scripts/plan-movement-names";
import * as mocks from "./mocks";

describe("PlanMovementNames", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("unique - free name", () => {
    expect(PlanMovementNames.unique(mocks.movementName, [mocks.anotherMovementName])).toEqual(
      mocks.movementName,
    );
  });

  test("unique - taken name", () => {
    const upper = v.parse(Plans.VO.MovementName, mocks.movementName.toUpperCase());
    const second = v.parse(Plans.VO.MovementName, `${mocks.movementName} 2`);

    expect(PlanMovementNames.unique(mocks.movementName, [upper])).toEqual(second);
    expect(PlanMovementNames.unique(mocks.movementName, [upper, second])).toEqual(
      v.parse(Plans.VO.MovementName, `${mocks.movementName} 3`),
    );
  });

  test("unique - taken name at the maximum length", () => {
    const longest = v.parse(Plans.VO.MovementName, "a".repeat(64));

    expect(PlanMovementNames.unique(longest, [longest])).toEqual(
      v.parse(Plans.VO.MovementName, `${"a".repeat(62)} 2`),
    );
  });

  test("apply", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    const missing = {
      planId: mocks.planId,
      planSectionId: mocks.planSectionId,
      movementId: mocks.movementId,
      movementName: mocks.anotherMovementName,
      requesterId: mocks.userId,
    };

    await bg.CorrelationStorage.run(mocks.correlationId, () => new PlanMovementNames(deps).apply([missing]));

    expect(eventStoreSave).toHaveBeenCalledTimes(1);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericPlanSectionMovementRenamedEvent]);
  });
});
