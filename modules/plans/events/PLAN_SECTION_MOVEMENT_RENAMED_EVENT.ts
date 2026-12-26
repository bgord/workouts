import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+plans/value-objects";

export const PLAN_SECTION_MOVEMENT_RENAMED_EVENT = "PLAN_SECTION_MOVEMENT_RENAMED_EVENT";

export const PlanSectionMovementRenamedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(PLAN_SECTION_MOVEMENT_RENAMED_EVENT),
  payload: v.object({
    planId: VO.PlanId,
    planSectionId: VO.PlanSectionId,
    movementId: VO.MovementId,
    movementName: VO.MovementName,
    requesterId: Auth.VO.UserId,
  }),
});

export type PlanSectionMovementRenamedEventType = v.InferOutput<typeof PlanSectionMovementRenamedEvent>;
