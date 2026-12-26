import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+plans/value-objects";

export const PLAN_SECTION_MOVEMENT_ADD_COMMAND = "PLAN_SECTION_MOVEMENT_ADD_COMMAND";

export const PlanSectionMovementAddCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  revision: v.instance(tools.Revision),
  name: v.literal(PLAN_SECTION_MOVEMENT_ADD_COMMAND),
  payload: v.object({
    planId: VO.PlanId,
    planSectionId: VO.PlanSectionId,
    movementId: VO.MovementId,
    movementName: VO.MovementName,
    exerciseInstruction: VO.ExerciseInstruction,
    requesterId: Auth.VO.UserId,
  }),
});

export type PlanSectionMovementAddCommandType = v.InferOutput<typeof PlanSectionMovementAddCommand>;
