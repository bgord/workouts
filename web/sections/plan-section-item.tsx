import * as bg from "@bgord/ui";
import type { PlanSection } from "../../modules/plans/queries/get-plan";
import * as ui from "../components";
import { PlanSectionCooldown } from "./plan-section-cooldown";
import { PlanSectionMovementAdd } from "./plan-section-movement-add";
import { PlanSectionMovementList } from "./plan-section-movement-list";
import { PlanSectionRemove } from "./plan-section-remove";
import { PlanSectionRename } from "./plan-section-rename";
import { PlanSectionWarmup } from "./plan-section-warmup";

export function PlanSectionItem(props: { section: PlanSection; first: boolean; last: boolean }) {
  const t = bg.useTranslations();

  const planSectionVisibility = bg.usePersistedToggle({ name: `plan-section-${props.section.id}` });
  const planSectionRename = bg.useToggle({ name: `plan-section-rename-${props.section.id}` });

  return (
    <ui.HairlineRow
      aria-label={props.section.name}
      data-stack="y"
      first={props.first}
      last={props.last}
      {...ui.Spacing.row}
    >
      <div data-stack="x" {...bg.Rhythm().times(3).style.minHeight} {...ui.Gap.related}>
        <ui.ChevronToggle
          aria-label={t("app.details", { name: props.section.name })}
          {...planSectionVisibility}
        />

        <div data-grow="1" data-minw="0">
          <PlanSectionRename section={props.section} {...planSectionRename} />
        </div>

        {planSectionRename.off && (
          <small data-shrink="0">
            {props.section.movements.length === 0
              ? t("plan.section.movement.list.empty")
              : t("plan.section.movement.count", { count: props.section.movements.length })}
          </small>
        )}
        {planSectionRename.off && <PlanSectionRemove {...props.section} />}
      </div>

      {planSectionVisibility.on && (
        <div data-stack="y" {...ui.Spacing.inset} {...planSectionVisibility.props.target}>
          <PlanSectionWarmup {...props.section} />

          <PlanSectionMovementList {...props.section} />

          <PlanSectionMovementAdd {...props.section} />

          <PlanSectionCooldown {...props.section} />
        </div>
      )}
    </ui.HairlineRow>
  );
}
