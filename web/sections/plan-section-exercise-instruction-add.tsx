import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import type { PlanSection } from "../../modules/plans/queries/get-plan";
import * as ui from "../components";
import { useExerciseInstructionForm } from "../hooks/use-exercise-instruction-form";
import { Plus } from "../icons";
import { planRoute } from "../router";
import { ExerciseInstructionFields } from "./exercise-instruction-fields";
import { ExerciseInstructionPick } from "./exercise-instruction-pick";

export function PlanSectionExerciseInstructionAdd(props: PlanSection) {
  const t = bg.useTranslations();
  const router = useRouter();
  const { plan } = planRoute.useLoaderData();

  const planSectionExerciseInstructionAdd = bg.useToggle({
    name: `plan-section-exercise-instruction-add-${props.id}`,
  });
  const form = useExerciseInstructionForm(props.id);

  const mutation = bg.useMutation({
    perform: () =>
      fetch(`/api/plans/${plan.data.id}/section/${props.id}/exercise-instruction`, {
        method: "POST",
        credentials: "include",
        headers: bg.WeakETag.fromRevision(plan.data.revision),
        body: JSON.stringify(form.payload()),
      }),
    onSuccess: async (_, context) => {
      planSectionExerciseInstructionAdd.disable();
      await router.invalidate({ filter: (match) => match.routeId === planRoute.id, sync: true });
      form.clear();
      context.form?.reset();
    },
  });

  const clear = bg.exec([form.clear, mutation.reset]);
  const close = bg.exec([clear, form.pick.disable, planSectionExerciseInstructionAdd.disable]);

  if (!props.actions.exerciseInstructionAdd.available) return null;

  return (
    <>
      <ui.HairlineBlock data-ml="1-5" data-stack="x" tone="subtle" {...ui.Spacing.rowCompact}>
        <ui.AddButton
          disabled={!props.actions.exerciseInstructionAdd.enabled}
          onClick={bg.exec([form.catalog.load, planSectionExerciseInstructionAdd.enable])}
          onFocus={form.catalog.load}
          onPointerEnter={form.catalog.load}
          {...ui.describedByHint(
            props.actions.exerciseInstructionAdd,
            `exercise-instruction-add-hint-${props.id}`,
          )}
          {...planSectionExerciseInstructionAdd.props.controller}
        >
          <ui.RowIndex aria-hidden>{props.movements.length + 1}</ui.RowIndex>

          <ui.AddPlaceholder />

          {t("plan.section.exercise.add.cta")}
        </ui.AddButton>

        <ui.ActionHint
          {...props.actions.exerciseInstructionAdd}
          data-shrink="0"
          id={`exercise-instruction-add-hint-${props.id}`}
        />
      </ui.HairlineBlock>

      <ui.Dialog {...planSectionExerciseInstructionAdd}>
        <ui.DialogHeader>
          {t("plan.section.exercise.add.cta")}
          <small data-ml="2">· {props.name}</small>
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

            {mutation.isError && <ui.DialogError>{t("plan.section.exercise.add.error")}</ui.DialogError>}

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
                {t("plan.section.exercise.add.cta")}
              </button>
            </ui.DialogFooter>
          </form>
        )}
      </ui.Dialog>
    </>
  );
}
