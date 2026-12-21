import * as bg from "@bgord/bun";
import * as v from "valibot";

export const WorkoutId = v.pipe(bg.UUID, v.brand("WorkoutId"));
export type WorkoutIdType = v.InferOutput<typeof WorkoutId>;
