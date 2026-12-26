import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import * as ui from "../components";
import { Play } from "../icons";
import { workoutRoute } from "../router";

export function WorkoutStart() {
  const t = bg.useTranslations();
  const router = useRouter();
  const { workout } = workoutRoute.useLoaderData();

  const mutation = bg.useMutation({
    perform: () =>
      fetch(`/api/workouts/${workout.data.id}/start`, {
        method: "PATCH",
        credentials: "include",
        headers: { ...bg.WeakETag.fromRevision(workout.data.revision), ...bg.TimeZoneOffset.get() },
      }),
    onSuccess: () => router.invalidate({ filter: (match) => match.routeId === workoutRoute.id, sync: true }),
  });

  if (!workout.actions.start.available) return null;

  return (
    <form
      aria-busy={mutation.isLoading}
      data-md-basis="0"
      data-md-grow="1"
      data-stack="y"
      onSubmit={mutation.handleSubmit}
      {...ui.Gap.cluster}
    >
      <button
        className="c-button"
        data-variant="primary"
        disabled={!workout.actions.start.enabled || mutation.isLoading}
        type="submit"
        {...ui.describedByHint(workout.actions.start, "workout-start-hint")}
      >
        <Play data-size="sm" />
        {t("workout.start.cta")}
      </button>

      {mutation.isError && (
        <output aria-live="assertive" data-tone="danger">
          {t("workout.start.error")}
        </output>
      )}
    </form>
  );
}
