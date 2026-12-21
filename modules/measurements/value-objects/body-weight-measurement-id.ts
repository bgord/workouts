import * as bg from "@bgord/bun";
import * as v from "valibot";

export const BodyWeightMeasurementId = v.pipe(bg.UUID, v.brand("BodyWeightMeasurementId"));
export type BodyWeightMeasurementIdType = v.InferOutput<typeof BodyWeightMeasurementId>;
