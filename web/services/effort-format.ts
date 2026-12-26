import type * as bg from "@bgord/ui";

export const EffortFormat = {
  set: String,
  target: (t: bg.TranslateType, sets: number, reps: string) => t("exercise.sets_reps", { sets, reps }),
  performance: (reps: ReadonlyArray<number>) => reps.join("/"),
};
