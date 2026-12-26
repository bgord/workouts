import * as bg from "@bgord/ui";
import { Link } from "@tanstack/react-router";
import { useId } from "react";
import type {
  PlanExerciseInstruction,
  PlanMovement,
  PlanSection,
} from "../../modules/plans/queries/get-plan";
import * as ui from "../components";
import { LateralityKit } from "../kits/laterality.kit";
import { ResistanceKit } from "../kits/resistance.kit";
import { planRoute } from "../router";
import { PlanItemMove } from "./plan-item-move";
import { PlanItemRemove } from "./plan-item-remove";
import { PlanSectionExerciseInstructionEdit } from "./plan-section-exercise-instruction-edit";

export function PlanSectionExerciseInstructionRow(props: {
  section: PlanSection;
  movement: PlanMovement;
  exerciseInstruction: PlanExerciseInstruction;
  position: number;
}) {
  const t = bg.useTranslations();
  const { exerciseInstruction } = props;
  const { plan } = planRoute.useLoaderData();
  const label = useId();
  const Resistance = ResistanceKit[exerciseInstruction.exercise.resistance];
  const Laterality = LateralityKit[exerciseInstruction.exercise.laterality];

  const url = `/api/plans/${plan.data.id}/section/${props.section.id}`;

  return (
    <li aria-labelledby={label} data-stack="x" {...ui.Spacing.rowCompact}>
      <PlanItemMove
        index={props.movement.exerciseInstructions.length > 1 && String.fromCharCode(65 + props.position)}
        name={exerciseInstruction.exercise.name}
        position={props.position}
        url={`${url}/movement/${props.movement.id}/exercise-instruction/${exerciseInstruction.id}/position`}
        {...exerciseInstruction.actions}
      />

      <Link
        aria-hidden
        data-shrink="0"
        params={{ exerciseId: exerciseInstruction.exercise.id }}
        tabIndex={-1}
        to="/catalog/exercise/$exerciseId"
      >
        <ui.ExerciseImage size={ui.ExerciseImageSize.sm} {...exerciseInstruction.exercise} />
      </Link>

      <div data-grow="1" data-minw="0" data-stack="y" {...ui.Gap.inline}>
        <ui.ExerciseLink
          id={label}
          params={{ exerciseId: exerciseInstruction.exercise.id }}
          title={exerciseInstruction.exercise.name}
          to="/catalog/exercise/$exerciseId"
        >
          {exerciseInstruction.exercise.name}
        </ui.ExerciseLink>

        <div data-cross="baseline" data-stack="x" {...ui.Gap.cluster}>
          <ui.SetsReps
            data-color="neutral-300"
            reps={exerciseInstruction.reps}
            sets={exerciseInstruction.sets}
          />

          {exerciseInstruction.rir !== null && (
            <ui.RirBadge rir={exerciseInstruction.rir} title={t("rir.target.label")} />
          )}
        </div>

        <div data-color="neutral-500" data-fs="xs" data-stack="x" data-wrap="wrap" {...ui.Gap.cluster}>
          <ui.ProgressionMethodBadge method={exerciseInstruction.progression} />
          <Resistance.Badge />
          <Laterality.Badge />
        </div>
      </div>

      <div data-shrink="0" data-stack="x" {...ui.Gap.inline}>
        <PlanSectionExerciseInstructionEdit
          exerciseInstruction={exerciseInstruction}
          movement={props.movement}
          url={`${url}/exercise-instruction/${exerciseInstruction.id}`}
        />

        <PlanItemRemove
          action={exerciseInstruction.actions.remove}
          name={exerciseInstruction.exercise.name}
          url={`${url}/exercise-instruction/${exerciseInstruction.id}`}
        />
      </div>
    </li>
  );
}
