import * as bg from "@bgord/ui";
import { Form } from "../../app/services/plan-section-exercise-instruction-add-form";
import { RepsScheme } from "../../modules/plans/value-objects/reps-scheme";
import { RepsSchemeOptions } from "../../modules/plans/value-objects/reps-scheme-options";
import * as ui from "../components";
import type { ExerciseInstructionForm } from "../hooks/use-exercise-instruction-form";
import { ProgressionMethodChoice } from "../services/progression-method-choice";

export function ExerciseInstructionFields(props: { form: ExerciseInstructionForm; loading: boolean }) {
  const t = bg.useTranslations();
  const { form } = props;

  if (!form.exercise) return null;

  return (
    <>
      <ui.ExercisePicked
        disabled={props.loading}
        exercise={form.exercise}
        onChange={bg.exec([form.catalog.load, form.pick.enable])}
      />

      <ui.Prescription data-cross="end">
        <div data-grow="1" data-stack="y" {...ui.Gap.field}>
          <span aria-hidden>{t("plan.section.exercise.add.sets.label")}</span>

          <ui.Stepper
            aria-label={t("plan.section.exercise.add.sets.label")}
            field={form.sets}
            variant="fill"
            {...Form.sets.pattern}
          />
        </div>

        <ui.Separator data-cross="center" data-stack="x" {...bg.Rhythm(34).times(1).style.height}>
          ×
        </ui.Separator>

        <div data-stack="y" style={{ flexGrow: 2 }} {...ui.Gap.field}>
          <div data-cross="center" data-main="between" data-stack="x" {...ui.Gap.cluster}>
            <span aria-hidden>{t("plan.section.exercise.add.reps.label")}</span>

            <ui.ChipButton onClick={form.toggleRepsScheme} pressed={form.scheme === RepsSchemeOptions.amrap}>
              {t("plan.section.exercise.add.amrap")}
            </ui.ChipButton>
          </div>

          <div data-cross="center" data-stack="x" {...ui.Gap.cluster}>
            <ui.Stepper
              aria-label={t("plan.section.exercise.add.reps.label")}
              field={form.repsMin}
              variant="fill"
              {...Form.repsMin.pattern}
            />

            <form.Reps.Field
              aria-label={t("plan.section.exercise.add.reps.max.label")}
              field={form.repsMax}
              {...Form.repsMax.pattern}
              min={form.repsMin.value ?? Form.repsMax.pattern.min}
            />
          </div>
        </div>
      </ui.Prescription>

      <ui.ProgressionMethodPicker
        field={form.progression}
        options={ProgressionMethodChoice.options(form.exercise.progressionMethods, form.scheme)}
      />

      {RepsScheme.allowsRir(form.scheme) && <ui.RirTargetPicker field={form.rir} />}
    </>
  );
}
