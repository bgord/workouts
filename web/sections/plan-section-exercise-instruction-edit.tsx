import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import type { PlanExerciseInstruction, PlanMovement } from "../../modules/plans/queries/get-plan";
import * as ui from "../components";
import { useExerciseInstructionForm } from "../hooks/use-exercise-instruction-form";
import { Pencil } from "../icons";
import { planRoute } from "../router";
import { Refusal } from "../services/refusal";
import { ExerciseInstructionFields } from "./exercise-instruction-fields";
import { ExerciseInstructionPick } from "./exercise-instruction-pick";

export function PlanSectionExerciseInstructionEdit(props: {
  movement: PlanMovement;
  exerciseInstruction: PlanExerciseInstruction;
  url: string;
}) {
  const t = bg.useTranslations();
  const router = useRouter();
  const { plan } = planRoute.useLoaderData();
  const { exerciseInstruction } = props;
  const { actions } = exerciseInstruction;

  const planSectionExerciseInstructionEdit = bg.useToggle({
    name: `plan-section-exercise-instruction-edit-${exerciseInstruction.id}`,
  });
  const form = useExerciseInstructionForm(exerciseInstruction.id, exerciseInstruction);

  const mutation = bg.useMutation({
    perform: () =>
      Refusal.guard(
        fetch(props.url, {
          method: "PATCH",
          credentials: "include",
          headers: bg.WeakETag.fromRevision(plan.data.revision),
          body: JSON.stringify(form.payload()),
        }),
      ),
    onSuccess: async () => {
      planSectionExerciseInstructionEdit.disable();
      await router.invalidate({ filter: (match) => match.routeId === planRoute.id, sync: true });
    },
  });

  const clear = bg.exec([form.clear, mutation.reset]);
  const close = bg.exec([clear, form.pick.disable, planSectionExerciseInstructionEdit.disable]);

  if (!actions.update.available) return null;

  return (
    <>
      <ui.IconButton
        aria-label={t("plan.section.exercise.edit.cta")}
        onClick={bg.exec([form.catalog.load, planSectionExerciseInstructionEdit.enable])}
        title={t("plan.section.exercise.edit.cta")}
        {...planSectionExerciseInstructionEdit.props.controller}
      >
        <Pencil data-size="sm" />
      </ui.IconButton>

      <ui.Dialog {...planSectionExerciseInstructionEdit}>
        <ui.DialogHeader>
          {t("plan.section.exercise.edit.cta")}
          <small data-ml="2">· {props.movement.name}</small>
        </ui.DialogHeader>

        <ExerciseInstructionPick form={form} onCancel={close} />

        {form.pick.off && (
          <form
            aria-busy={mutation.isLoading}
            data-stack="y"
            onSubmit={mutation.handleSubmit}
            {...ui.Gap.stack}
          >
            <ExerciseInstructionFields form={form} loading={mutation.isLoading} />

            {mutation.isError && (
              <ui.DialogError>
                {t(Refusal.explain(mutation.error, "plan.section.exercise.edit.error"))}
              </ui.DialogError>
            )}

            <ui.DialogFooter
              disabled={mutation.isLoading}
              onCancel={close}
              start={<ui.ButtonClear disabled={form.unchanged && form.query.empty} onClick={clear} />}
            >
              <button
                className="c-button"
                data-variant="primary"
                disabled={form.unchanged || !form.ready || mutation.isLoading}
                type="submit"
              >
                {t("app.save")}
              </button>
            </ui.DialogFooter>
          </form>
        )}
      </ui.Dialog>
    </>
  );
}
