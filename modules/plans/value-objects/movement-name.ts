import * as v from "valibot";
import { MovementNameMax, MovementNameMin } from "./movement-name.validation";

export const MovementNameError = { Type: "movement.name.type", Invalid: "movement.name.invalid" };

export const MovementName = v.pipe(
  v.string(MovementNameError.Type),
  v.trim(),
  v.minLength(MovementNameMin, MovementNameError.Invalid),
  v.maxLength(MovementNameMax, MovementNameError.Invalid),
  v.brand("MovementName"),
);

export type MovementNameType = v.InferOutput<typeof MovementName>;
