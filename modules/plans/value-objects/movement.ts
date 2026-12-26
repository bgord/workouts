import type { ExerciseInstructionType } from "./exercise-instruction";
import type { MovementIdType } from "./movement-id";
import type { MovementNameType } from "./movement-name";

// Place in a section filled by one of its exercise instructions per workout.
// The UI calls such an exercise instruction a variant.
export type Movement = {
  id: MovementIdType;
  name?: MovementNameType;
  exerciseInstructions: Array<ExerciseInstructionType>;
};
