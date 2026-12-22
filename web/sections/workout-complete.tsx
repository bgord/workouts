import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import * as ui from "../components";
import { Check } from "../icons";
import { workoutRoute } from "../router";

export function WorkoutComplete() {
  const t = bg.useTranslations();
  const router = useRouter();
  const { workout } = workoutRoute.useLoaderData();

  const workoutComplete = bg.useToggle({ name: "workout-complete" });

  const mutation = bg.useMutation({
    perform: () =>
      fetch(`/api/workouts/${workout.data.id}/complete`, {
        method: "PATCH",
        credentials: "include",
        headers: bg.WeakETag.fromRevision(workout.data.revision),
      }),
    onSuccess: async () => {
      workoutComplete.disable();
      await router.invalidate({ filter: (match) => match.routeId === workoutRoute.id, sync: true });
    },
  });

  if (!workout.actions.complete.available) return null;

  const name = t("workout.title", { plan: workout.data.planName, section: workout.data.planSectionName });

  return (
    <div data-md-basis="0" data-md-grow="1" data-stack="y">
      <button
        aria-haspopup="dialog"
        className="c-button"
        data-variant="secondary"
        disabled={!workout.actions.complete.enabled}
        onClick={workoutComplete.enable}
        type="button"
        {...ui.describedByHint(workout.actions.complete, "workout-complete-hint")}
      >
        <Check data-size="sm" />
        {t("workout.complete.cta")}
      </button>

      <ui.Dialog {...workoutComplete}>
        <ui.DialogHeader>{t("workout.complete.header")}</ui.DialogHeader>

        <ui.DialogBody>
          <ui.DialogInfo>{t("workout.complete.info", { name })}</ui.DialogInfo>
        </ui.DialogBody>

        <form
          aria-busy={mutation.isLoading}
          data-stack="y"
          onSubmit={mutation.handleSubmit}
          {...ui.Gap.stack}
        >
          {mutation.isError && <ui.DialogError>{t("workout.complete.error")}</ui.DialogError>}

          <ui.DialogFooter disabled={mutation.isLoading} onCancel={workoutComplete.disable}>
            <button className="c-button" data-variant="primary" disabled={mutation.isLoading} type="submit">
              {t("workout.complete.cta")}
            </button>
          </ui.DialogFooter>
        </form>
      </ui.Dialog>
    </div>
  );
}
