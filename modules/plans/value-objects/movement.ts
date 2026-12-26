import type { ExerciseInstructionType } from "./exercise-instruction";
import type { MovementIdType } from "./movement-id";
import type { MovementNameType } from "./movement-name";

export type Movement = {
  id: MovementIdType;
  name?: MovementNameType;
  exerciseInstructions: Array<ExerciseInstructionType>;
};
