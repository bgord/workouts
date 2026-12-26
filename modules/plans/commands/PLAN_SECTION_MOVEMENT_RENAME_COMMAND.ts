import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+plans/value-objects";

export const PLAN_SECTION_MOVEMENT_RENAME_COMMAND = "PLAN_SECTION_MOVEMENT_RENAME_COMMAND";

export const PlanSectionMovementRenameCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  revision: v.instance(tools.Revision),
  name: v.literal(PLAN_SECTION_MOVEMENT_RENAME_COMMAND),
  payload: v.object({
    planId: VO.PlanId,
    planSectionId: VO.PlanSectionId,
    movementId: VO.MovementId,
    movementName: VO.MovementName,
    requesterId: Auth.VO.UserId,
  }),
});

export type PlanSectionMovementRenameCommandType = v.InferOutput<typeof PlanSectionMovementRenameCommand>;
