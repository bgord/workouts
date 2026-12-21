import * as tools from "@bgord/tools";
import * as v from "valibot";

export const SetNumber = v.pipe(tools.IntegerPositive, v.brand("SetNumber"));
export type SetNumberType = v.InferOutput<typeof SetNumber>;
