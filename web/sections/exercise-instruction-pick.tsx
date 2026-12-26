import * as bg from "@bgord/ui";
import * as ui from "../components";
import type { ExerciseInstructionForm } from "../hooks/use-exercise-instruction-form";

export function ExerciseInstructionPick(props: { form: ExerciseInstructionForm; onCancel: () => void }) {
  const { form } = props;

  if (!form.catalog.exercises) return null;
  if (form.exercise && form.pick.off) return null;

  return (
    <>
      <div data-minh="0" data-stack="y">
        <ui.ExercisePicker
          exercises={form.catalog.exercises}
          name={form.exerciseId.input.props.name}
          onCancel={form.exercise && bg.exec([form.query.clear, form.pick.disable])}
          onChange={form.choose}
          query={form.query}
          value={form.exerciseId.value}
        />
      </div>

      {!form.exercise && <ui.DialogFooter onCancel={props.onCancel} />}
    </>
  );
}
