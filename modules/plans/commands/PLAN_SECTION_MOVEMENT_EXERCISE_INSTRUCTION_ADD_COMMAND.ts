import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+plans/value-objects";

export const PLAN_SECTION_MOVEMENT_EXERCISE_INSTRUCTION_ADD_COMMAND =
  "PLAN_SECTION_MOVEMENT_EXERCISE_INSTRUCTION_ADD_COMMAND";

export const PlanSectionMovementExerciseInstructionAddCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  revision: v.instance(tools.Revision),
  name: v.literal(PLAN_SECTION_MOVEMENT_EXERCISE_INSTRUCTION_ADD_COMMAND),
  payload: v.object({
    planId: VO.PlanId,
    planSectionId: VO.PlanSectionId,
    movementId: VO.MovementId,
    exerciseInstruction: VO.ExerciseInstruction,
    requesterId: Auth.VO.UserId,
  }),
});

export type PlanSectionMovementExerciseInstructionAddCommandType = v.InferOutput<
  typeof PlanSectionMovementExerciseInstructionAddCommand
>;
