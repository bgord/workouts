import * as bg from "@bgord/bun";
import * as v from "valibot";

export const MovementId = v.pipe(bg.UUID, v.brand("MovementId"));
export type MovementIdType = v.InferOutput<typeof MovementId>;
