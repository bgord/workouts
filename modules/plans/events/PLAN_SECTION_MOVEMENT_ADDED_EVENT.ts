import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+plans/value-objects";

export const PLAN_SECTION_MOVEMENT_ADDED_EVENT = "PLAN_SECTION_MOVEMENT_ADDED_EVENT";

export const PlanSectionMovementAddedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(PLAN_SECTION_MOVEMENT_ADDED_EVENT),
  payload: v.object({
    planId: VO.PlanId,
    planSectionId: VO.PlanSectionId,
    movementId: VO.MovementId,
    movementName: VO.MovementName,
    requesterId: Auth.VO.UserId,
  }),
});

export type PlanSectionMovementAddedEventType = v.InferOutput<typeof PlanSectionMovementAddedEvent>;
