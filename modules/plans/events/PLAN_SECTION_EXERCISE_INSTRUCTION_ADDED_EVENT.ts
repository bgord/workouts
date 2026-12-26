import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+plans/value-objects";

export const PLAN_SECTION_EXERCISE_INSTRUCTION_ADDED_EVENT = "PLAN_SECTION_EXERCISE_INSTRUCTION_ADDED_EVENT";

export const PlanSectionExerciseInstructionAddedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(PLAN_SECTION_EXERCISE_INSTRUCTION_ADDED_EVENT),
  version: v.literal(3),
  payload: v.object({
    planId: VO.PlanId,
    planSectionId: VO.PlanSectionId,
    movementId: VO.MovementId,
    exerciseInstruction: VO.ExerciseInstruction,
    requesterId: Auth.VO.UserId,
  }),
});

export type PlanSectionExerciseInstructionAddedEventType = v.InferOutput<
  typeof PlanSectionExerciseInstructionAddedEvent
>;
