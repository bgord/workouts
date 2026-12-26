import type * as Auth from "+auth";
import type * as VO from "+plans/value-objects";

export type FinalizedPlanForOwner = {
  id: VO.PlanIdType;
  name: VO.PlanNameType;
  sections: ReadonlyArray<{
    id: VO.PlanSectionIdType;
    name: VO.PlanSectionNameType;
    movements: ReadonlyArray<{ id: VO.MovementIdType; name: VO.MovementNameType }>;
  }>;
};

export interface GetFinalizedPlanForOwner {
  execute(userId: Auth.VO.UserIdType): Promise<FinalizedPlanForOwner | null>;
}
