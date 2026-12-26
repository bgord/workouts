import { describe, expect, test } from "bun:test";
import { EventUpcaster } from "+infra/tools/event-upcaster";
import * as mocks from "./mocks";

const { movementId, ...payload } = mocks.GenericPlanSectionExerciseInstructionAddedEvent.payload;

describe("EventUpcaster", () => {
  test("PLAN_SECTION_EXERCISE_INSTRUCTION_ADDED_EVENT - v2 to v3", () => {
    const event = { ...mocks.GenericPlanSectionExerciseInstructionAddedEvent, version: 2, payload };

    expect(EventUpcaster.upcast(event)).toEqual(mocks.GenericPlanSectionExerciseInstructionAddedEvent);
  });

  test("PLAN_SECTION_EXERCISE_INSTRUCTION_ADDED_EVENT - v1 to v3", () => {
    const event = {
      ...mocks.GenericPlanSectionExerciseInstructionAddedEvent,
      version: 1,
      payload: { ...payload, exerciseInstruction: { ...mocks.exerciseInstruction, progression: undefined } },
    };

    expect(EventUpcaster.upcast(event)).toEqual(mocks.GenericPlanSectionExerciseInstructionAddedEvent);
  });
});
