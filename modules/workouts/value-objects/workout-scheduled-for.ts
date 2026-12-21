import * as tools from "@bgord/tools";
import * as v from "valibot";

export const WorkoutScheduledFor = v.pipe(tools.DayIsoId, v.brand("WorkoutScheduledFor"));
export type WorkoutScheduledForType = v.InferOutput<typeof WorkoutScheduledFor>;
