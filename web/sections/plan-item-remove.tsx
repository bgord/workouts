import type { ActionState } from "@bgord/bun";
import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import * as ui from "../components";
import { X } from "../icons";
import { planRoute } from "../router";

export function PlanItemRemove(props: { url: string; name: string; action: ActionState }) {
  const t = bg.useTranslations();
  const router = useRouter();
  const { plan } = planRoute.useLoaderData();

  const mutation = bg.useMutation({
    perform: () =>
      fetch(props.url, {
        method: "DELETE",
        credentials: "include",
        headers: bg.WeakETag.fromRevision(plan.data.revision),
      }),
    onSuccess: () => router.invalidate({ filter: (match) => match.routeId === planRoute.id, sync: true }),
  });

  if (!props.action.available) return null;

  return (
    <form
      aria-busy={mutation.isLoading}
      data-cross="end"
      data-stack="y"
      onSubmit={mutation.handleSubmit}
      {...ui.Gap.inline}
    >
      <ui.IconButton
        aria-label={t("plan.section.exercise.remove.title", { name: props.name })}
        disabled={mutation.isLoading}
        title={t("plan.section.exercise.remove.title", { name: props.name })}
        tone="danger"
        type="submit"
      >
        <X data-size="sm" />
      </ui.IconButton>

      {mutation.isError && (
        <output aria-live="assertive" data-tone="danger">
          {t("plan.section.exercise.remove.error", { name: props.name })}
        </output>
      )}
    </form>
  );
}
