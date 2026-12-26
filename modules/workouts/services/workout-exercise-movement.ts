import type * as Queries from "+workouts/queries";
import * as VO from "+workouts/value-objects";

type WorkoutExerciseMovementFacts = {
  exercises: ReadonlyArray<{ movementName: VO.WorkoutMovementNameType | null }>;
  index: number;
};

export class WorkoutExerciseMovement {
  constructor(private readonly facts: WorkoutExerciseMovementFacts) {}

  calculate(): Queries.WorkoutExerciseMovement | null {
    const name = this.facts.exercises[this.facts.index]?.movementName;

    if (!name) return null;

    return {
      name,
      placement:
        this.facts.exercises[this.facts.index - 1]?.movementName === name
          ? VO.MovementPlacementOptions.following
          : VO.MovementPlacementOptions.first,
    };
  }
}
