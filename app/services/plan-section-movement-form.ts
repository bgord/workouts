import { MovementNameMax, MovementNameMin } from "../../modules/plans/value-objects/movement-name.validation";

export const Form = {
  movementName: {
    pattern: { min: MovementNameMin, max: MovementNameMax },
    field: { name: "movementName" },
  },
};
