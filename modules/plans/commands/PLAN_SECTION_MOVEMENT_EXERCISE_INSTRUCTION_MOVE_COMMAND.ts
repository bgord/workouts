import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+plans/value-objects";

export const PLAN_SECTION_MOVEMENT_EXERCISE_INSTRUCTION_MOVE_COMMAND =
  "PLAN_SECTION_MOVEMENT_EXERCISE_INSTRUCTION_MOVE_COMMAND";

export const PlanSectionMovementExerciseInstructionMoveCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  revision: v.instance(tools.Revision),
  name: v.literal(PLAN_SECTION_MOVEMENT_EXERCISE_INSTRUCTION_MOVE_COMMAND),
  payload: v.object({
    planId: VO.PlanId,
    planSectionId: VO.PlanSectionId,
    movementId: VO.MovementId,
    exerciseInstructionId: VO.ExerciseInstructionId,
    position: VO.ExerciseInstructionPosition,
    requesterId: Auth.VO.UserId,
  }),
});

export type PlanSectionMovementExerciseInstructionMoveCommandType = v.InferOutput<
  typeof PlanSectionMovementExerciseInstructionMoveCommand
>;
