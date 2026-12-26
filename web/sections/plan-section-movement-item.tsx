import * as bg from "@bgord/ui";
import type { PlanMovement, PlanSection } from "../../modules/plans/queries/get-plan";
import * as ui from "../components";
import { planRoute } from "../router";
import { PlanItemMove } from "./plan-item-move";
import { PlanItemRemove } from "./plan-item-remove";
import { PlanSectionExerciseInstructionRow } from "./plan-section-exercise-instruction-row";
import { PlanSectionMovementExerciseInstructionAdd } from "./plan-section-movement-exercise-instruction-add";
import { PlanSectionMovementRename } from "./plan-section-movement-rename";

export function PlanSectionMovementItem(props: {
  section: PlanSection;
  movement: PlanMovement;
  position: number;
}) {
  const t = bg.useTranslations();
  const { plan } = planRoute.useLoaderData();
  const { movement } = props;

  const planSectionMovementRename = bg.useToggle({ name: `plan-section-movement-rename-${movement.id}` });

  const url = `/api/plans/${plan.data.id}/section/${props.section.id}/movement/${movement.id}`;

  return (
    <ui.HairlineRow aria-label={movement.name} data-py="2" data-stack="y" tone="subtle">
      <div data-stack="x" {...ui.Gap.related}>
        <PlanItemMove
          index={props.position + 1}
          name={movement.name}
          position={props.position}
          url={`${url}/position`}
          {...movement.actions}
        />

        <div data-grow="1" data-minw="0" data-stack="y" {...ui.Gap.inline}>
          <PlanSectionMovementRename
            movement={movement}
            url={`${url}/rename`}
            {...planSectionMovementRename}
          />

          {planSectionMovementRename.off && movement.exerciseInstructions.length > 1 && (
            <small>
              {t("plan.section.movement.choice", { count: movement.exerciseInstructions.length })}
            </small>
          )}
        </div>

        {planSectionMovementRename.off && (
          <PlanItemRemove action={movement.actions.remove} name={movement.name} url={url} />
        )}
      </div>

      <ul aria-label={t("plan.section.movement.exercises", { name: movement.name })} data-stack="y">
        {movement.exerciseInstructions.map((exerciseInstruction, position) => (
          <PlanSectionExerciseInstructionRow
            exerciseInstruction={exerciseInstruction}
            key={exerciseInstruction.id}
            movement={movement}
            position={position}
            section={props.section}
          />
        ))}
      </ul>

      <PlanSectionMovementExerciseInstructionAdd movement={movement} url={`${url}/exercise-instruction`} />
    </ui.HairlineRow>
  );
}
