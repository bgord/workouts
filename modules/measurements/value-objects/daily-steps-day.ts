import * as tools from "@bgord/tools";
import * as v from "valibot";

export const DailyStepsDay = v.pipe(tools.DayIsoId, v.brand("DailyStepsDay"));
export type DailyStepsDayType = v.InferOutput<typeof DailyStepsDay>;
