import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import type { PlanExerciseInstruction, PlanSection } from "../../modules/plans/queries/get-plan";
import * as ui from "../components";
import { ChevronDown, ChevronUp } from "../icons";
import { planRoute } from "../router";

export function PlanSectionExerciseInstructionMove(props: {
  section: PlanSection;
  exerciseInstruction: PlanExerciseInstruction;
  position: number;
}) {
  const t = bg.useTranslations();
  const router = useRouter();
  const { plan } = planRoute.useLoaderData();

  const move = (position: number) =>
    fetch(
      `/api/plans/${plan.data.id}/section/${props.section.id}/exercise-instruction/${props.exerciseInstruction.id}/position`,
      {
        method: "PATCH",
        credentials: "include",
        headers: bg.WeakETag.fromRevision(plan.data.revision),
        body: JSON.stringify({ position }),
      },
    );

  const up = bg.useMutation({
    perform: () => move(props.position - 1),
    onSuccess: () => router.invalidate({ filter: (match) => match.routeId === planRoute.id, sync: true }),
  });
  const down = bg.useMutation({
    perform: () => move(props.position + 1),
    onSuccess: () => router.invalidate({ filter: (match) => match.routeId === planRoute.id, sync: true }),
  });

  if (!props.exerciseInstruction.actions.moveUp.available) {
    return <ui.RowIndex>{props.position + 1}</ui.RowIndex>;
  }

  const busy = up.isLoading || down.isLoading;
  const moveUp = props.exerciseInstruction.actions.moveUp;
  const moveDown = props.exerciseInstruction.actions.moveDown;
  const downHint = ui.hintOf(moveDown);
  const upHint = ui.hintOf(moveUp);

  return (
    <div data-cross="center" data-shrink="0" data-stack="y">
      <ui.IconButton
        aria-label={t("plan.section.exercise.move.up.title", {
          name: props.exerciseInstruction.exercise.name,
        })}
        data-width="auto"
        disabled={!moveUp.enabled || busy}
        onClick={() => up.mutate()}
        title={
          upHint
            ? t(upHint)
            : t("plan.section.exercise.move.up.title", { name: props.exerciseInstruction.exercise.name })
        }
        {...bg.Rhythm().times(2).style.height}
      >
        <ChevronUp data-size="sm" />
      </ui.IconButton>

      <ui.RowIndex>{props.position + 1}</ui.RowIndex>

      <ui.IconButton
        aria-label={t("plan.section.exercise.move.down.title", {
          name: props.exerciseInstruction.exercise.name,
        })}
        data-width="auto"
        disabled={!moveDown.enabled || busy}
        onClick={() => down.mutate()}
        title={
          downHint
            ? t(downHint)
            : t("plan.section.exercise.move.down.title", { name: props.exerciseInstruction.exercise.name })
        }
        {...bg.Rhythm().times(2).style.height}
      >
        <ChevronDown data-size="sm" />
      </ui.IconButton>

      {(up.isError || down.isError) && (
        <output aria-live="assertive" data-tone="danger">
          {t("plan.section.exercise.move.error")}
        </output>
      )}
    </div>
  );
}
