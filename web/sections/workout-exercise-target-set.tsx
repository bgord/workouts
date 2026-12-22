import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { Form } from "../../app/services/workout-target-form";
import { RepsScheme } from "../../modules/plans/value-objects/reps-scheme";
import type { WorkoutExercise } from "../../modules/workouts/queries/get-workout";
import * as ui from "../components";
import { RepsSchemeFormat } from "../kits/reps-scheme.format";
import { ResistanceKit } from "../kits/resistance.kit";
import { workoutRoute } from "../router";
import { WeightFormat } from "../services/weight-format";
import { WorkoutExerciseRecentPerformances } from "./workout-exercise-recent-performances";
import { WorkoutExerciseTargetProgression } from "./workout-exercise-target-progression";

export function WorkoutExerciseTargetSet(props: { exercise: WorkoutExercise } & bg.UseToggleReturnType) {
  const t = bg.useTranslations();
  const router = useRouter();
  const { workout } = workoutRoute.useLoaderData();
  const { toggle } = bg.extractUseToggle(props);
  const action = props.exercise.actions.targetSet;
  const progression = props.exercise.targetProgression;
  const Resistance = ResistanceKit[props.exercise.resistance];
  const repsField = RepsSchemeFormat[RepsScheme.of(props.exercise.prescription.reps)].targetField;

  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-arguments
  const sets = bg.useNumberField<number>({
    name: `sets-${props.exercise.id}`,
    defaultValue: props.exercise.target?.sets ?? progression?.last.sets ?? props.exercise.prescription.sets,
  });

  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-arguments
  const reps = bg.useNumberField<number>({
    name: `reps-${props.exercise.id}`,
    defaultValue:
      props.exercise.target?.reps ?? progression?.last.reps ?? props.exercise.prescription.reps.min,
  });

  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-arguments
  const load = bg.useNumberField<number>({
    name: `load-${props.exercise.id}`,
    // eslint-disable-next-line no-nested-ternary
    defaultValue: props.exercise.target
      ? WeightFormat.kilograms(props.exercise.target.load)
      : progression
        ? WeightFormat.kilograms(progression.last.load)
        : bg.NumberField.EMPTY,
  });

  const history = bg.useToggle({ name: `workout-exercise-history-${props.exercise.id}` });

  const mutation = bg.useMutation({
    perform: () =>
      fetch(`/api/workouts/${workout.data.id}/exercise/${props.exercise.id}/target`, {
        method: "PATCH",
        credentials: "include",
        headers: bg.WeakETag.fromRevision(workout.data.revision),
        body: JSON.stringify({
          sets: sets.value,
          reps: reps.value,
          load: Resistance.payload(load),
        }),
      }),
    onSuccess: async () => {
      toggle.disable();
      await router.invalidate({ filter: (match) => match.routeId === workoutRoute.id, sync: true });
    },
  });

  const cancel = bg.exec([sets.clear, reps.clear, load.clear, mutation.reset, toggle.disable]);
  const unchanged = Boolean(props.exercise.target) && sets.unchanged && reps.unchanged && load.unchanged;

  if (!action.available || toggle.off) return null;

  return (
    <>
      <form
        aria-busy={mutation.isLoading}
        aria-label={t("workout.target.cta")}
        data-md-ml="1"
        data-md-pl="8"
        data-pl="12"
        data-stack="x"
        data-wrap="wrap"
        onSubmit={mutation.handleSubmit}
        {...ui.Gap.related}
        {...ui.describedByHint(action, `workout-exercise-target-set-hint-${props.exercise.id}`)}
        {...toggle.props.target}
      >
        <div data-stack="x" {...ui.Gap.cluster}>
          <ui.Stepper
            aria-label={t("workout.target.sets.label")}
            disabled={mutation.isLoading}
            field={sets}
            variant="compact"
            width={40}
            {...Form.sets.pattern}
          />

          <ui.Separator>×</ui.Separator>

          <ui.Stepper
            aria-label={t(repsField.label)}
            disabled={mutation.isLoading}
            field={reps}
            unit={repsField.unit}
            variant="compact"
            width={40}
            {...Form.reps.pattern}
          />

          <Resistance.Field
            aria-label={t("workout.target.load.label")}
            disabled={mutation.isLoading}
            field={load}
            separator={<ui.Separator>@</ui.Separator>}
            variant="compact"
          />
        </div>

        <ui.InlineEditActions
          data-md-ml="auto"
          data-shrink="0"
          disabled={
            !action.enabled ||
            sets.empty ||
            reps.empty ||
            !Resistance.ready(load) ||
            unchanged ||
            mutation.isLoading
          }
          onCancel={cancel}
        />

        <ui.ActionHint {...action} id={`workout-exercise-target-set-hint-${props.exercise.id}`} />

        {mutation.isError && (
          <output aria-live="assertive" data-tone="danger" data-width="100%">
            {t("workout.target.error")}
          </output>
        )}
      </form>

      {progression && (
        <WorkoutExerciseTargetProgression
          disabled={mutation.isLoading}
          history={history}
          load={load}
          prescription={props.exercise.prescription}
          progression={progression}
          reps={reps}
          resistance={props.exercise.resistance}
          sessions={props.exercise.recentPerformances.length}
          sets={sets}
        />
      )}

      <WorkoutExerciseRecentPerformances exercise={props.exercise} {...history} />
    </>
  );
}
