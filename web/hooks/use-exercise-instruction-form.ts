import * as bg from "@bgord/ui";
import { Form } from "../../app/services/plan-section-exercise-instruction-add-form";
import type { PlanExerciseInstruction } from "../../modules/plans/queries/get-plan";
import type { ProgressionMethodOptions } from "../../modules/plans/value-objects/progression-method-options";
import { RepsScheme } from "../../modules/plans/value-objects/reps-scheme";
import { RepsSchemeOptions } from "../../modules/plans/value-objects/reps-scheme-options";
import { RepsSchemeKit } from "../kits/reps-scheme.kit";
import { ProgressionMethodChoice } from "../services/progression-method-choice";
import { useExerciseCatalog } from "./use-exercise-catalog";

type ExerciseInstructionInitial = Pick<PlanExerciseInstruction, "sets" | "reps" | "progression" | "rir"> &
  Partial<Pick<PlanExerciseInstruction, "exercise">>;

export function useExerciseInstructionForm(id: string, initial?: ExerciseInstructionInitial) {
  const catalog = useExerciseCatalog();
  const pick = bg.useToggle({ name: `exercise-instruction-pick-${id}` });

  const exerciseId = bg.useTextField<string>({
    name: `${Form.exerciseId.field.name}-${id}`,
    defaultValue: initial?.exercise?.id,
  });
  const query = bg.useTextField({ name: `${Form.query.field.name}-${id}` });
  const sets = bg.useNumberField<number>({
    name: `${Form.sets.field.name}-${id}`,
    defaultValue: initial?.sets ?? Form.sets.field.defaultValue,
  });
  const repsMin = bg.useNumberField<number>({
    name: `${Form.repsMin.field.name}-${id}`,
    defaultValue: initial?.reps.min ?? Form.repsMin.field.defaultValue,
  });
  const repsMax = bg.useNumberField<number>({
    name: `${Form.repsMax.field.name}-${id}`,
    defaultValue: initial?.reps.max ?? Form.repsMax.field.defaultValue,
  });
  const repsScheme = bg.useTextField<RepsSchemeOptions>({
    name: `${Form.repsScheme.field.name}-${id}`,
    defaultValue: initial ? RepsScheme.of(initial.reps) : Form.repsScheme.field.defaultValue,
  });
  const progression = bg.useTextField<ProgressionMethodOptions>({
    name: `${Form.progression.field.name}-${id}`,
    defaultValue: initial?.progression ?? Form.progression.field.defaultValue,
  });
  const rir = bg.useNumberField<number>({
    name: `${Form.rir.field.name}-${id}`,
    defaultValue: initial?.rir ?? undefined,
  });

  const exercise = catalog.find(exerciseId.value) ?? initial?.exercise;
  const scheme = repsScheme.value ?? RepsSchemeOptions.range;
  const Reps = RepsSchemeKit[scheme];

  return {
    catalog,
    pick,
    exerciseId,
    query,
    sets,
    repsMin,
    repsMax,
    progression,
    rir,
    exercise,
    scheme,
    Reps,

    choose: (chosen: NonNullable<ReturnType<typeof catalog.find>>) => {
      exerciseId.set(chosen.id);
      progression.set(ProgressionMethodChoice.keep(chosen.progressionMethods, scheme, progression.value));
      pick.disable();
    },

    toggleRepsScheme: () => {
      repsScheme.set(Reps.toggled);
      RepsSchemeKit[Reps.toggled].align(repsMin, repsMax);
      progression.set(
        ProgressionMethodChoice.keep(exercise?.progressionMethods, Reps.toggled, progression.value),
      );
      if (!RepsScheme.allowsRir(Reps.toggled)) rir.set(undefined);
    },

    payload: () => ({
      exerciseId: exerciseId.value,
      sets: sets.value,
      reps: Reps.payload(repsMin, repsMax),
      progression: progression.value,
      rir: rir.value,
    }),

    ready: !sets.empty && !repsMin.empty && Reps.ready(repsMax),

    unchanged:
      bg.Fields.allUnchanged([exerciseId, sets, repsMin, repsScheme, progression, rir]) &&
      Reps.unchanged(repsMax),

    clear: bg.exec([
      exerciseId.clear,
      query.clear,
      sets.clear,
      repsMin.clear,
      repsMax.clear,
      repsScheme.clear,
      progression.clear,
      rir.clear,
    ]),
  };
}

export type ExerciseInstructionForm = ReturnType<typeof useExerciseInstructionForm>;
