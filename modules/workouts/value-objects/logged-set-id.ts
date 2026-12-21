import * as bg from "@bgord/bun";
import * as v from "valibot";

export const LoggedSetId = v.pipe(bg.UUID, v.brand("LoggedSetId"));
export type LoggedSetIdType = v.InferOutput<typeof LoggedSetId>;
