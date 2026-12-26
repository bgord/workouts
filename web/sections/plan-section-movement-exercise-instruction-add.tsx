import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import type { PlanMovement } from "../../modules/plans/queries/get-plan";
import * as ui from "../components";
import { useExerciseInstructionForm } from "../hooks/use-exercise-instruction-form";
import { Plus } from "../icons";
import { planRoute } from "../router";
import { Refusal } from "../services/refusal";
import { ExerciseInstructionFields } from "./exercise-instruction-fields";
import { ExerciseInstructionPick } from "./exercise-instruction-pick";

export function PlanSectionMovementExerciseInstructionAdd(props: { movement: PlanMovement; url: string }) {
  const t = bg.useTranslations();
  const router = useRouter();
  const { plan } = planRoute.useLoaderData();
  const { movement } = props;
  const [first] = movement.exerciseInstructions;

  const planSectionMovementExerciseInstructionAdd = bg.useToggle({
    name: `plan-section-movement-exercise-instruction-add-${movement.id}`,
  });
  const form = useExerciseInstructionForm(movement.id, first && { ...first, exercise: undefined });

  const mutation = bg.useMutation({
    perform: () =>
      Refusal.guard(
        fetch(props.url, {
          method: "POST",
          credentials: "include",
          headers: bg.WeakETag.fromRevision(plan.data.revision),
          body: JSON.stringify(form.payload()),
        }),
      ),
    onSuccess: async (_, context) => {
      planSectionMovementExerciseInstructionAdd.disable();
      await router.invalidate({ filter: (match) => match.routeId === planRoute.id, sync: true });
      form.clear();
      context.form?.reset();
    },
  });

  const clear = bg.exec([form.clear, mutation.reset]);
  const close = bg.exec([clear, form.pick.disable, planSectionMovementExerciseInstructionAdd.disable]);

  if (!movement.actions.exerciseInstructionAdd.available) return null;

  return (
    <>
      <div data-stack="x" data-wrap="wrap" {...ui.Spacing.rowCompact}>
        <ui.AddButton
          aria-label={t("plan.section.movement.exercise.add.label", { name: movement.name })}
          disabled={!movement.actions.exerciseInstructionAdd.enabled}
          onClick={bg.exec([form.catalog.load, planSectionMovementExerciseInstructionAdd.enable])}
          onFocus={form.catalog.load}
          onPointerEnter={form.catalog.load}
          {...ui.describedByHint(
            movement.actions.exerciseInstructionAdd,
            `movement-exercise-instruction-add-hint-${movement.id}`,
          )}
          {...planSectionMovementExerciseInstructionAdd.props.controller}
        >
          <span
            aria-hidden
            data-main="center"
            data-shrink="0"
            data-stack="x"
            {...bg.Rhythm().times(2).style.width}
          >
            <Plus data-size="sm" />
          </span>

          {t("plan.section.movement.exercise.add.cta")}
        </ui.AddButton>

        <ui.ActionHint
          {...movement.actions.exerciseInstructionAdd}
          data-shrink="0"
          id={`movement-exercise-instruction-add-hint-${movement.id}`}
        />
      </div>

      <ui.Dialog {...planSectionMovementExerciseInstructionAdd}>
        <ui.DialogHeader>
          {t("plan.section.movement.exercise.add.cta")}
          <small data-ml="2">· {movement.name}</small>
        </ui.DialogHeader>

        <ExerciseInstructionPick form={form} onCancel={close} />

        {form.exercise && form.pick.off && (
          <form
            aria-busy={mutation.isLoading}
            data-stack="y"
            onSubmit={mutation.handleSubmit}
            {...ui.Gap.stack}
          >
            <ExerciseInstructionFields form={form} loading={mutation.isLoading} />

            {mutation.isError && (
              <ui.DialogError>
                {t(Refusal.explain(mutation.error, "plan.section.movement.exercise.add.error"))}
              </ui.DialogError>
            )}

            <ui.DialogFooter
              disabled={mutation.isLoading}
              onCancel={close}
              start={<ui.ButtonClear onClick={clear} />}
            >
              <button
                className="c-button"
                data-variant="primary"
                disabled={!form.ready || mutation.isLoading}
                type="submit"
              >
                <Plus data-size="sm" />
                {t("plan.section.movement.exercise.add.cta")}
              </button>
            </ui.DialogFooter>
          </form>
        )}
      </ui.Dialog>
    </>
  );
}
