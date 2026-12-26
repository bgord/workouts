import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { Form } from "../../app/services/plan-section-movement-form";
import type { PlanSection } from "../../modules/plans/queries/get-plan";
import * as ui from "../components";
import { useExerciseInstructionForm } from "../hooks/use-exercise-instruction-form";
import { Plus } from "../icons";
import { planRoute } from "../router";
import { Refusal } from "../services/refusal";
import { ExerciseInstructionFields } from "./exercise-instruction-fields";
import { ExerciseInstructionPick } from "./exercise-instruction-pick";

export function PlanSectionMovementAdd(props: PlanSection) {
  const t = bg.useTranslations();
  const router = useRouter();
  const { plan } = planRoute.useLoaderData();

  const planSectionMovementAdd = bg.useToggle({
    name: `plan-section-movement-add-${props.id}`,
  });
  const movementName = bg.useTextField({ name: `${Form.movementName.field.name}-${props.id}` });
  const form = useExerciseInstructionForm(props.id);

  const mutation = bg.useMutation({
    perform: () =>
      Refusal.guard(
        fetch(`/api/plans/${plan.data.id}/section/${props.id}/movement`, {
          method: "POST",
          credentials: "include",
          headers: bg.WeakETag.fromRevision(plan.data.revision),
          body: JSON.stringify({ movementName: movementName.value, ...form.payload() }),
        }),
      ),
    onSuccess: async (_, context) => {
      planSectionMovementAdd.disable();
      await router.invalidate({ filter: (match) => match.routeId === planRoute.id, sync: true });
      form.clear();
      movementName.clear();
      context.form?.reset();
    },
  });

  const clear = bg.exec([form.clear, movementName.clear, mutation.reset]);
  const close = bg.exec([clear, form.pick.disable, planSectionMovementAdd.disable]);

  if (!props.actions.movementAdd.available) return null;

  return (
    <>
      <ui.HairlineBlock data-ml="1-5" data-stack="x" tone="subtle" {...ui.Spacing.rowCompact}>
        <ui.AddButton
          disabled={!props.actions.movementAdd.enabled}
          onClick={bg.exec([form.catalog.load, planSectionMovementAdd.enable])}
          onFocus={form.catalog.load}
          onPointerEnter={form.catalog.load}
          {...ui.describedByHint(props.actions.movementAdd, `movement-add-hint-${props.id}`)}
          {...planSectionMovementAdd.props.controller}
        >
          <ui.RowIndex aria-hidden>{props.movements.length + 1}</ui.RowIndex>

          <ui.AddPlaceholder />

          {t("plan.section.movement.add.cta")}
        </ui.AddButton>

        <ui.ActionHint {...props.actions.movementAdd} data-shrink="0" id={`movement-add-hint-${props.id}`} />
      </ui.HairlineBlock>

      <ui.Dialog {...planSectionMovementAdd}>
        <ui.DialogHeader>
          {t("plan.section.movement.add.cta")}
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
            <div data-stack="y" {...ui.Gap.field}>
              <label {...movementName.label.props}>{t("plan.section.movement.name.label")}</label>

              <input
                autoFocus
                className="c-input"
                maxLength={Form.movementName.pattern.max}
                minLength={Form.movementName.pattern.min}
                placeholder={t("plan.section.movement.name.placeholder")}
                required
                {...movementName.input.props}
              />
            </div>

            <ExerciseInstructionFields form={form} loading={mutation.isLoading} />

            {mutation.isError && (
              <ui.DialogError>
                {t(Refusal.explain(mutation.error, "plan.section.movement.add.error"))}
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
                disabled={movementName.empty || !form.ready || mutation.isLoading}
                type="submit"
              >
                <Plus data-size="sm" />
                {t("plan.section.movement.add.cta")}
              </button>
            </ui.DialogFooter>
          </form>
        )}
      </ui.Dialog>
    </>
  );
}
