import type * as bg from "@bgord/bun";
import type * as Auth from "+auth";
import type * as VO from "+plans/value-objects";

export type PlanSectionActions = { exerciseInstructionAdd: bg.ActionState; movementAdd: bg.ActionState };

export type MovementActions = {
  rename: bg.ActionState;
  moveUp: bg.ActionState;
  moveDown: bg.ActionState;
  remove: bg.ActionState;
  exerciseInstructionAdd: bg.ActionState;
};

export type ExerciseInstructionActions = {
  update: bg.ActionState;
  moveUp: bg.ActionState;
  moveDown: bg.ActionState;
  remove: bg.ActionState;
};

export type PlanExerciseInstruction = Omit<VO.ExerciseInstructionSnapshot, "exercise"> & {
  exercise: VO.ExerciseWithProgressionMethods;
  actions: ExerciseInstructionActions;
};

export type PlanMovement = Omit<VO.MovementSnapshot, "exerciseInstructions"> & {
  exerciseInstructions: Array<PlanExerciseInstruction>;
  actions: MovementActions;
};

export type PlanSection = Omit<VO.PlanSectionSnapshot, "movements"> & {
  movements: Array<PlanMovement>;
  actions: PlanSectionActions;
};

export type PlanGetResponse = {
  data: Omit<VO.PlanSnapshot, "sections"> & { sections: Array<PlanSection> };
  actions: {
    finalize: bg.ActionState;
    rename: bg.ActionState;
    descriptionSet: bg.ActionState;
    editingEnable: bg.ActionState;
    archive: bg.ActionState;
    restore: bg.ActionState;
    remove: bg.ActionState;
    sectionCreate: bg.ActionState;
    sectionRename: bg.ActionState;
    sectionWarmupSet: bg.ActionState;
    sectionCooldownSet: bg.ActionState;
    sectionRemove: bg.ActionState;
    coverageView: bg.ActionState;
  };
  coverage: VO.PlanCategoryCoverage;
};

export interface GetPlan {
  execute(planId: VO.PlanIdType, userId: Auth.VO.UserIdType): Promise<PlanGetResponse | null>;
}
