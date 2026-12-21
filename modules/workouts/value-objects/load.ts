import * as tools from "@bgord/tools";
import * as v from "valibot";

export const Load = v.pipe(tools.WeightGrams, v.brand("Load"));
export type LoadType = v.InferOutput<typeof Load>;
