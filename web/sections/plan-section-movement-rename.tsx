import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { Form } from "../../app/services/plan-section-movement-form";
import type { PlanMovement } from "../../modules/plans/queries/get-plan";
import * as ui from "../components";
import { planRoute } from "../router";
import { Refusal } from "../services/refusal";

export function PlanSectionMovementRename(
  props: { movement: PlanMovement; url: string } & bg.UseToggleReturnType,
) {
  const t = bg.useTranslations();
  const router = useRouter();
  const { plan } = planRoute.useLoaderData();
  const { toggle } = bg.extractUseToggle(props);

  const movementName = bg.useTextField({
    name: `${Form.movementName.field.name}-${props.movement.id}`,
    defaultValue: props.movement.name,
  });

  const mutation = bg.useMutation({
    perform: () =>
      Refusal.guard(
        fetch(props.url, {
          method: "POST",
          credentials: "include",
          headers: bg.WeakETag.fromRevision(plan.data.revision),
          body: JSON.stringify({ movementName: movementName.value }),
        }),
      ),
    onSuccess: async () => {
      toggle.disable();
      await router.invalidate({ filter: (match) => match.routeId === planRoute.id, sync: true });
    },
  });

  if (!props.movement.actions.rename.available) {
    return (
      <h3 data-color="neutral-400" data-transform="truncate" title={props.movement.name}>
        {props.movement.name}
      </h3>
    );
  }

  if (toggle.off) {
    return (
      <h3 aria-label={props.movement.name} data-color="neutral-400">
        <button
          aria-label={t("plan.section.rename.cta", { name: props.movement.name })}
          data-cursor="pointer"
          data-disp="block"
          data-focus-ring-offset="inset"
          data-maxw="100%"
          data-transform="truncate"
          disabled={!props.movement.actions.rename.enabled}
          onClick={toggle.enable}
          title={t("plan.section.rename.cta", { name: props.movement.name })}
          type="button"
          {...toggle.props.controller}
        >
          {props.movement.name}
        </button>
      </h3>
    );
  }

  return (
    <form
      aria-busy={mutation.isLoading}
      data-stack="y"
      onSubmit={mutation.handleSubmit}
      {...ui.Gap.cluster}
      {...toggle.props.target}
    >
      <div data-stack="x" {...ui.Gap.inline}>
        <input
          aria-label={t("plan.section.movement.name.label")}
          autoFocus
          className="c-input"
          data-grow="1"
          data-minw="0"
          maxLength={Form.movementName.pattern.max}
          minLength={Form.movementName.pattern.min}
          required
          {...movementName.input.props}
        />

        <ui.InlineEditActions
          disabled={movementName.unchanged || mutation.isLoading}
          onCancel={bg.exec([movementName.clear, mutation.reset, toggle.disable])}
        />
      </div>

      {mutation.isError && (
        <output aria-live="assertive" data-tone="danger">
          {t(Refusal.explain(mutation.error, "plan.section.movement.rename.error"))}
        </output>
      )}
    </form>
  );
}
