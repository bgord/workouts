import type { ActionState } from "@bgord/bun";
import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import * as ui from "../components";
import { ChevronDown, ChevronUp } from "../icons";
import { planRoute } from "../router";

export function PlanItemMove(props: {
  url: string;
  name: string;
  index: React.ReactNode;
  position: number;
  moveUp: ActionState;
  moveDown: ActionState;
}) {
  const t = bg.useTranslations();
  const router = useRouter();
  const { plan } = planRoute.useLoaderData();

  const move = (position: number) =>
    fetch(props.url, {
      method: "PATCH",
      credentials: "include",
      headers: bg.WeakETag.fromRevision(plan.data.revision),
      body: JSON.stringify({ position }),
    });

  const up = bg.useMutation({
    perform: () => move(props.position - 1),
    onSuccess: () => router.invalidate({ filter: (match) => match.routeId === planRoute.id, sync: true }),
  });
  const down = bg.useMutation({
    perform: () => move(props.position + 1),
    onSuccess: () => router.invalidate({ filter: (match) => match.routeId === planRoute.id, sync: true }),
  });

  if (!props.moveUp.available) {
    return (
      <ui.RowIndex data-main="center" data-shrink="0" data-stack="x" {...bg.Rhythm().times(2).style.width}>
        {props.index}
      </ui.RowIndex>
    );
  }

  const busy = up.isLoading || down.isLoading;
  const downHint = ui.hintOf(props.moveDown);
  const upHint = ui.hintOf(props.moveUp);

  return (
    <div data-cross="center" data-shrink="0" data-stack="y" {...bg.Rhythm().times(2).style.width}>
      <ui.IconButton
        aria-label={t("plan.section.exercise.move.up.title", { name: props.name })}
        data-width="auto"
        disabled={!props.moveUp.enabled || busy}
        onClick={() => up.mutate()}
        title={upHint ? t(upHint) : t("plan.section.exercise.move.up.title", { name: props.name })}
        {...bg.Rhythm().times(2).style.height}
      >
        <ChevronUp data-size="sm" />
      </ui.IconButton>

      <ui.RowIndex>{props.index}</ui.RowIndex>

      <ui.IconButton
        aria-label={t("plan.section.exercise.move.down.title", { name: props.name })}
        data-width="auto"
        disabled={!props.moveDown.enabled || busy}
        onClick={() => down.mutate()}
        title={downHint ? t(downHint) : t("plan.section.exercise.move.down.title", { name: props.name })}
        {...bg.Rhythm().times(2).style.height}
      >
        <ChevronDown data-size="sm" />
      </ui.IconButton>

      {(up.isError || down.isError) && (
        <output aria-live="assertive" data-tone="danger">
          {t("plan.section.exercise.move.error", { name: props.name })}
        </output>
      )}
    </div>
  );
}
