import * as bg from "@bgord/ui";
import type { PlanSection } from "../../modules/plans/queries/get-plan";
import { PlanSectionMovementItem } from "./plan-section-movement-item";

export function PlanSectionMovementList(props: PlanSection) {
  const t = bg.useTranslations();

  if (props.movements.length === 0) return null;

  return (
    <ul aria-label={t("plan.section.movements")} data-stack="y" data-width="100%">
      {props.movements.map((movement, position) => (
        <PlanSectionMovementItem key={movement.id} movement={movement} position={position} section={props} />
      ))}
    </ul>
  );
}
