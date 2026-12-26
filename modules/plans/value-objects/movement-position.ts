import * as tools from "@bgord/tools";
import * as v from "valibot";

export const MovementPosition = v.pipe(tools.IntegerNonNegative, v.brand("MovementPosition"));
export type MovementPositionType = v.InferOutput<typeof MovementPosition>;
