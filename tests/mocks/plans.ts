import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Plans from "+plans";
import { userId } from "./auth";
import {
  anotherExerciseId,
  anotherExerciseName,
  exercise,
  exerciseCategory,
  exerciseId,
  exerciseName,
  exerciseWithCategories,
} from "./exercises";
import { commit, correlationId, expectAnyId, revision, T0 } from "./shared";

export const planId = v.parse(Plans.VO.PlanId, "8e9ec237-fe50-4a77-b917-54e1d3bf9eec");
export const planName = v.parse(Plans.VO.PlanName, "PPL");

export const anotherPlanName = v.parse(Plans.VO.PlanName, "Push Pull Legs");

export const planSectionId = v.parse(Plans.VO.PlanSectionId, "a47013e9-23b1-4ce5-ab1e-eb95e5399636");
export const planSectionName = v.parse(Plans.VO.PlanSectionName, "Push");
export const planSectionNameLowercase = v.parse(Plans.VO.PlanSectionName, "push");

export const planSectionWarmup = v.parse(
  Plans.VO.PlanSectionWarmup,
  "5 min bike, band pull-aparts 2x15, empty bar bench 2x10",
);

export const planSectionCooldown = v.parse(
  Plans.VO.PlanSectionCooldown,
  "Pec stretch 2x30s each side, lat hang 60s",
);

export const anotherPlanSectionId = v.parse(Plans.VO.PlanSectionId, "a792b3cd-e519-4db4-8b99-c0b18aadb44b");
export const anotherPlanSectionName = v.parse(Plans.VO.PlanSectionName, "Push A");
export const anotherPlanSectionNameLowercase = v.parse(Plans.VO.PlanSectionName, "push a");
export const thirdPlanSectionId = v.parse(Plans.VO.PlanSectionId, "b0f0f0f7-6a0e-4c58-9a05-2f0c39e4a2f1");
export const thirdPlanSectionName = v.parse(Plans.VO.PlanSectionName, "Pull");

export const exerciseInstructionId = v.parse(
  Plans.VO.ExerciseInstructionId,
  "4c0dd7b6-4d7e-40ca-94cb-4c340d0b1daf",
);

export const anotherExerciseInstructionId = v.parse(
  Plans.VO.ExerciseInstructionId,
  "0dd8da64-d1a8-4904-8fbb-8835589b93e7",
);

export const movementId = v.parse(Plans.VO.MovementId, exerciseInstructionId);
export const anotherMovementId = v.parse(Plans.VO.MovementId, anotherExerciseInstructionId);

export const movementName = v.parse(Plans.VO.MovementName, "Chest horizontal push");
export const movementNameLowercase = v.parse(Plans.VO.MovementName, "chest horizontal push");
export const anotherMovementName = v.parse(Plans.VO.MovementName, "Shoulder vertical push");

export const movementPosition = v.parse(Plans.VO.MovementPosition, 0);
export const anotherMovementPosition = v.parse(Plans.VO.MovementPosition, 1);
export const beyondMovementPosition = v.parse(Plans.VO.MovementPosition, 5);

export const exerciseInstructionPosition = v.parse(Plans.VO.ExerciseInstructionPosition, 0);
export const anotherExerciseInstructionPosition = v.parse(Plans.VO.ExerciseInstructionPosition, 1);
export const beyondExerciseInstructionPosition = v.parse(Plans.VO.ExerciseInstructionPosition, 5);

export const sets = v.parse(Plans.VO.Sets, 3);
export const anotherSets = v.parse(Plans.VO.Sets, 4);

export const progression = Plans.VO.ProgressionMethodOptions.double_progression;
export const anotherProgression = Plans.VO.ProgressionMethodOptions.linear_progression;

const exerciseProgressionMethods = [
  Plans.VO.ProgressionMethodOptions.double_progression,
  Plans.VO.ProgressionMethodOptions.linear_progression,
  Plans.VO.ProgressionMethodOptions.rep_progression,
  Plans.VO.ProgressionMethodOptions.none,
];

export const exerciseCatalogResponse: Plans.Queries.ExerciseCatalogResponse = {
  data: [{ ...exerciseWithCategories, progressionMethods: exerciseProgressionMethods }],
};

export const exerciseCatalogResponseEmpty: Plans.Queries.ExerciseCatalogResponse = { data: [] };

export const repsRange = v.parse(Plans.VO.RepsRange, { min: 8, max: 12 });
export const anotherRepsRange = v.parse(Plans.VO.RepsRange, { min: 6, max: 6 });
export const amrapRepsRange = v.parse(Plans.VO.RepsRange, { min: 5 });

export const rirTarget = v.parse(Plans.VO.RirTarget, 2);

export const exerciseInstruction: Plans.VO.ExerciseInstructionType = {
  id: exerciseInstructionId,
  exerciseId,
  reps: repsRange,
  sets,
  progression,
};

export const anotherExerciseInstruction: Plans.VO.ExerciseInstructionType = {
  id: exerciseInstructionId,
  exerciseId,
  reps: anotherRepsRange,
  sets: anotherSets,
  progression,
};

export const anotherExerciseInstructionAndExercise: Plans.VO.ExerciseInstructionType = {
  id: exerciseInstructionId,
  exerciseId: anotherExerciseId,
  reps: repsRange,
  sets,
  progression,
};

export const otherExerciseInstruction: Plans.VO.ExerciseInstructionType = {
  id: anotherExerciseInstructionId,
  exerciseId,
  reps: anotherRepsRange,
  sets: anotherSets,
  progression,
};

export const otherExerciseInstructionWithAnotherExercise: Plans.VO.ExerciseInstructionType = {
  id: anotherExerciseInstructionId,
  exerciseId: anotherExerciseId,
  reps: anotherRepsRange,
  sets: anotherSets,
  progression,
};

export const movement: Plans.VO.Movement = { id: movementId, exerciseInstructions: [exerciseInstruction] };

export const anotherMovement: Plans.VO.Movement = {
  id: anotherMovementId,
  exerciseInstructions: [otherExerciseInstruction],
};

export const anotherMovementWithAnotherExercise: Plans.VO.Movement = {
  id: anotherMovementId,
  exerciseInstructions: [otherExerciseInstructionWithAnotherExercise],
};

export const movementWithTwoExercises: Plans.VO.Movement = {
  id: movementId,
  name: movementName,
  exerciseInstructions: [exerciseInstruction, otherExerciseInstructionWithAnotherExercise],
};

const linearExerciseInstruction: Plans.VO.ExerciseInstructionType = {
  id: exerciseInstructionId,
  exerciseId,
  reps: repsRange,
  sets,
  progression: anotherProgression,
};

export const amrapExerciseInstruction: Plans.VO.ExerciseInstructionType = {
  id: exerciseInstructionId,
  exerciseId,
  reps: amrapRepsRange,
  sets,
  progression: Plans.VO.ProgressionMethodOptions.rep_progression,
};

export const amrapDoubleProgressionExerciseInstruction: Plans.VO.ExerciseInstructionType = {
  id: exerciseInstructionId,
  exerciseId,
  reps: amrapRepsRange,
  sets,
  progression,
};

export const rirExerciseInstruction: Plans.VO.ExerciseInstructionType = {
  id: exerciseInstructionId,
  exerciseId,
  reps: repsRange,
  sets,
  progression,
  rir: rirTarget,
};

export const amrapRirExerciseInstruction: Plans.VO.ExerciseInstructionType = {
  id: exerciseInstructionId,
  exerciseId,
  reps: amrapRepsRange,
  sets,
  progression: Plans.VO.ProgressionMethodOptions.rep_progression,
  rir: rirTarget,
};

export const planSummary: Plans.VO.PlanSummary = {
  id: planId,
  name: planName,
  description: null,
  status: Plans.VO.PlanStatusEnum.draft,
  revision: revision.value,
  updatedAt: T0.ms,
  sections: tools.Int.nonNegative(2),
};
const exerciseInstructionSnapshot: Plans.VO.ExerciseInstructionSnapshot = {
  id: exerciseInstruction.id,
  exercise,
  sets: exerciseInstruction.sets,
  reps: exerciseInstruction.reps,
  progression,
  rir: null,
};

const otherExerciseInstructionSnapshot: Plans.VO.ExerciseInstructionSnapshot = {
  id: otherExerciseInstruction.id,
  exercise,
  sets: otherExerciseInstruction.sets,
  reps: otherExerciseInstruction.reps,
  progression,
  rir: null,
};

export const movementSnapshot: Plans.VO.MovementSnapshot = {
  id: movementId,
  name: movementName,
  exerciseInstructions: [exerciseInstructionSnapshot],
};

const anotherMovementSnapshot: Plans.VO.MovementSnapshot = {
  id: anotherMovementId,
  name: anotherMovementName,
  exerciseInstructions: [otherExerciseInstructionSnapshot],
};

export const planSection: Plans.VO.PlanSectionSnapshot = {
  id: planSectionId,
  name: planSectionName,
  warmup: planSectionWarmup,
  cooldown: planSectionCooldown,
  movements: [movementSnapshot],
};
const anotherPlanSection: Plans.VO.PlanSectionSnapshot = {
  id: anotherPlanSectionId,
  name: anotherPlanSectionName,
  warmup: null,
  cooldown: null,
  movements: [anotherMovementSnapshot],
};

const planSectionAtLimit: Plans.VO.PlanSectionSnapshot = {
  id: planSectionId,
  name: planSectionName,
  warmup: null,
  cooldown: null,
  movements: Array.from({ length: Plans.VO.PlanSectionMovementLimitMax }, () => ({
    id: v.parse(Plans.VO.MovementId, crypto.randomUUID()),
    name: movementName,
    exerciseInstructions: Array.from({ length: Plans.VO.MovementExerciseInstructionLimitMax }, () => ({
      ...exerciseInstructionSnapshot,
      id: v.parse(Plans.VO.ExerciseInstructionId, crypto.randomUUID()),
    })),
  })),
};

export const planSectionEmpty: Plans.VO.PlanSectionSnapshot = {
  id: anotherPlanSectionId,
  name: anotherPlanSectionName,
  warmup: null,
  cooldown: null,
  movements: [],
};

export const planSectionsAtLimit: ReadonlyArray<Plans.VO.PlanSectionSnapshot> = Array.from(
  { length: Plans.VO.PlanSectionLimitForPlanMax },
  () => planSection,
);

export const plan: Plans.VO.PlanSnapshot = {
  id: planId,
  name: planName,
  description: null,
  status: Plans.VO.PlanStatusEnum.draft,
  revision: revision.value,
  updatedAt: T0.ms,
  sections: [planSection, anotherPlanSection],
};

export const planWithRir: Plans.VO.PlanSnapshot = {
  ...plan,
  sections: [
    {
      ...planSection,
      movements: [
        { ...movementSnapshot, exerciseInstructions: [{ ...exerciseInstructionSnapshot, rir: rirTarget }] },
      ],
    },
  ],
};

export const planWithTwoExerciseMovement: Plans.VO.PlanSnapshot = {
  ...plan,
  sections: [
    {
      ...planSection,
      movements: [
        {
          ...movementSnapshot,
          exerciseInstructions: [
            exerciseInstructionSnapshot,
            {
              ...otherExerciseInstructionSnapshot,
              exercise: { ...exercise, id: anotherExerciseId, name: anotherExerciseName },
            },
          ],
        },
        anotherMovementSnapshot,
      ],
    },
  ],
};

export const planWithSectionAtLimit: Plans.VO.PlanSnapshot = {
  ...plan,
  sections: [planSectionAtLimit],
};

export const planWithSectionActions: Plans.Queries.PlanGetResponse["data"] = {
  ...plan,
  sections: plan.sections.map((section) => ({
    ...section,
    movements: section.movements.map((movement) => ({
      ...movement,
      exerciseInstructions: movement.exerciseInstructions.map((exerciseInstruction) => ({
        ...exerciseInstruction,
        exercise: { ...exerciseInstruction.exercise, progressionMethods: exerciseProgressionMethods },
        actions: {
          update: { available: true, enabled: true, hints: [] },
          moveUp: { available: true, enabled: true, hints: [] },
          moveDown: { available: true, enabled: true, hints: [] },
          remove: { available: true, enabled: true, hints: [] },
        },
      })),
      actions: {
        rename: { available: true, enabled: true, hints: [] },
        moveUp: { available: true, enabled: true, hints: [] },
        moveDown: { available: true, enabled: true, hints: [] },
        remove: { available: true, enabled: true, hints: [] },
        exerciseInstructionAdd: { available: true, enabled: true, hints: [] },
      },
    })),
    actions: {
      movementAdd: { available: true, enabled: true, hints: [] },
      exerciseInstructionAdd: { available: true, enabled: true, hints: [] },
    },
  })),
};

export const planCategoryCoverage: Plans.VO.PlanCategoryCoverage = [
  {
    category: exerciseCategory,
    primarySets: tools.Int.nonNegative(3),
    secondarySets: tools.Int.nonNegative(0),
    total: 3,
    primaryShare: 1,
    secondaryShare: 0,
  },
];

export const planCategoryCoverageEmpty: Plans.VO.PlanCategoryCoverage = [
  {
    category: exerciseCategory,
    primarySets: tools.Int.nonNegative(0),
    secondarySets: tools.Int.nonNegative(0),
    total: 0,
    primaryShare: 0,
    secondaryShare: 0,
  },
];

const planStream = v.parse(bg.EventStream, `plan_${planId}`);

export const GenericPlanCreatedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_CREATED_EVENT",
  payload: { planId, planName, userId },
} satisfies Plans.Events.PlanCreatedEventType;

export const GenericPlanSectionCreatedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_SECTION_CREATED_EVENT",
  payload: { planId, planSectionId, planSectionName, requesterId: userId },
} satisfies Plans.Events.PlanSectionCreatedEventType;

export const GenericPlanSectionCreatedEventSecond = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_SECTION_CREATED_EVENT",
  payload: {
    planId,
    planSectionId: anotherPlanSectionId,
    planSectionName: anotherPlanSectionName,
    requesterId: userId,
  },
} satisfies Plans.Events.PlanSectionCreatedEventType;

export const GenericPlanSectionCreatedEventThird = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_SECTION_CREATED_EVENT",
  payload: {
    planId,
    planSectionId: anotherPlanSectionId,
    planSectionName: thirdPlanSectionName,
    requesterId: userId,
  },
} satisfies Plans.Events.PlanSectionCreatedEventType;

export const GenericPlanSectionRemovedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_SECTION_REMOVED_EVENT",
  payload: { planId, planSectionId, requesterId: userId },
} satisfies Plans.Events.PlanSectionRemovedEventType;

export const GenericPlanSectionRenamedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_SECTION_RENAMED_EVENT",
  payload: { planId, planSectionId, planSectionName: anotherPlanSectionName, requesterId: userId },
} satisfies Plans.Events.PlanSectionRenamedEventType;

export const GenericPlanSectionRenamedEventLowercase = {
  ...GenericPlanSectionRenamedEvent,
  payload: { planId, planSectionId, planSectionName: planSectionNameLowercase, requesterId: userId },
} satisfies Plans.Events.PlanSectionRenamedEventType;

export const GenericPlanSectionWarmupSetEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_SECTION_WARMUP_SET_EVENT",
  payload: { planId, planSectionId, warmup: planSectionWarmup, requesterId: userId },
} satisfies Plans.Events.PlanSectionWarmupSetEventType;

export const GenericPlanSectionWarmupUnsetEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_SECTION_WARMUP_SET_EVENT",
  payload: { planId, planSectionId, warmup: undefined, requesterId: userId },
} satisfies Plans.Events.PlanSectionWarmupSetEventType;

export const GenericPlanSectionCooldownSetEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_SECTION_COOLDOWN_SET_EVENT",
  payload: { planId, planSectionId, cooldown: planSectionCooldown, requesterId: userId },
} satisfies Plans.Events.PlanSectionCooldownSetEventType;

export const GenericPlanSectionCooldownUnsetEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_SECTION_COOLDOWN_SET_EVENT",
  payload: { planId, planSectionId, cooldown: undefined, requesterId: userId },
} satisfies Plans.Events.PlanSectionCooldownSetEventType;

export const GenericPlanArchivedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_ARCHIVED_EVENT",
  payload: { planId, requesterId: userId },
} satisfies Plans.Events.PlanArchivedEventType;

export const GenericPlanFinalizedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_FINALIZED_EVENT",
  payload: { planId, requesterId: userId },
} satisfies Plans.Events.PlanFinalizedEventType;

export const GenericPlanRestoredEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_RESTORED_EVENT",
  payload: { planId, requesterId: userId },
} satisfies Plans.Events.PlanRestoredEventType;

export const GenericPlanRemovedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_REMOVED_EVENT",
  payload: { planId, requesterId: userId },
} satisfies Plans.Events.PlanRemovedEventType;

export const GenericPlanEditingEnabledEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_EDITING_ENABLED_EVENT",
  payload: { planId, requesterId: userId },
} satisfies Plans.Events.PlanEditingEnabledEventType;

export const GenericPlanRenamedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_RENAMED_EVENT",
  payload: { planId, planName: anotherPlanName, requesterId: userId },
} satisfies Plans.Events.PlanRenamedEventType;

export const planDescription = v.parse(
  Plans.VO.PlanDescription,
  "Push/pull/legs, 3x a week, rest every 4th week",
);

export const GenericPlanDescriptionSetEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_DESCRIPTION_SET_EVENT",
  payload: { planId, description: planDescription, requesterId: userId },
} satisfies Plans.Events.PlanDescriptionSetEventType;

export const GenericPlanDescriptionUnsetEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_DESCRIPTION_SET_EVENT",
  payload: { planId, description: undefined, requesterId: userId },
} satisfies Plans.Events.PlanDescriptionSetEventType;

export const GenericPlanSectionExerciseInstructionAddedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 3,
  commit,
  name: "PLAN_SECTION_EXERCISE_INSTRUCTION_ADDED_EVENT",
  payload: { planId, planSectionId, movementId, exerciseInstruction, requesterId: userId },
} satisfies Plans.Events.PlanSectionExerciseInstructionAddedEventType;

export const GenericPlanSectionExerciseInstructionAddedEventSecond = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 3,
  commit,
  name: "PLAN_SECTION_EXERCISE_INSTRUCTION_ADDED_EVENT",
  payload: {
    planId,
    planSectionId,
    movementId: anotherMovementId,
    exerciseInstruction: otherExerciseInstructionWithAnotherExercise,
    requesterId: userId,
  },
} satisfies Plans.Events.PlanSectionExerciseInstructionAddedEventType;

export const GenericPlanSectionExerciseInstructionAddedEventThird = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 3,
  commit,
  name: "PLAN_SECTION_EXERCISE_INSTRUCTION_ADDED_EVENT",
  payload: {
    planId,
    planSectionId,
    movementId: anotherMovementId,
    exerciseInstruction: otherExerciseInstruction,
    requesterId: userId,
  },
} satisfies Plans.Events.PlanSectionExerciseInstructionAddedEventType;

export const GenericPlanSectionExerciseInstructionAddedEventAnother = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 3,
  commit,
  name: "PLAN_SECTION_EXERCISE_INSTRUCTION_ADDED_EVENT",
  payload: {
    planId,
    planSectionId: anotherPlanSectionId,
    movementId,
    exerciseInstruction,
    requesterId: userId,
  },
} satisfies Plans.Events.PlanSectionExerciseInstructionAddedEventType;

const GenericPlanSectionExerciseInstructionAddedEventLinear = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 3,
  commit,
  name: "PLAN_SECTION_EXERCISE_INSTRUCTION_ADDED_EVENT",
  payload: {
    planId,
    planSectionId,
    movementId,
    exerciseInstruction: linearExerciseInstruction,
    requesterId: userId,
  },
} satisfies Plans.Events.PlanSectionExerciseInstructionAddedEventType;

export const GenericPlanSectionExerciseInstructionAddedEventRir = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 3,
  commit,
  name: "PLAN_SECTION_EXERCISE_INSTRUCTION_ADDED_EVENT",
  payload: {
    planId,
    planSectionId,
    movementId,
    exerciseInstruction: rirExerciseInstruction,
    requesterId: userId,
  },
} satisfies Plans.Events.PlanSectionExerciseInstructionAddedEventType;

export const GenericPlanSectionExerciseInstructionRemovedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_SECTION_EXERCISE_INSTRUCTION_REMOVED_EVENT",
  payload: { planId, planSectionId, exerciseInstructionId, requesterId: userId },
} satisfies Plans.Events.PlanSectionExerciseInstructionRemovedEventType;

export const GenericPlanSectionExerciseInstructionUpdatedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 2,
  commit,
  name: "PLAN_SECTION_EXERCISE_INSTRUCTION_UPDATED_EVENT",
  payload: {
    planId,
    planSectionId,
    exerciseInstruction: {
      id: exerciseInstructionId,
      reps: anotherRepsRange,
      sets: anotherSets,
      progression,
    },
    requesterId: userId,
  },
} satisfies Plans.Events.PlanSectionExerciseInstructionUpdatedEventType;

export const GenericPlanSectionExerciseInstructionExerciseChangedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_SECTION_EXERCISE_INSTRUCTION_EXERCISE_CHANGED_EVENT",
  payload: {
    planId,
    planSectionId,
    exerciseInstruction: { id: exerciseInstructionId, exerciseId: anotherExerciseId },
    requesterId: userId,
  },
} satisfies Plans.Events.PlanSectionExerciseInstructionExerciseChangedEventType;

export const GenericPlanSectionExerciseInstructionMovedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_SECTION_EXERCISE_INSTRUCTION_MOVED_EVENT",
  payload: {
    planId,
    planSectionId,
    exerciseInstructionId,
    position: anotherExerciseInstructionPosition,
    requesterId: userId,
  },
} satisfies Plans.Events.PlanSectionExerciseInstructionMovedEventType;

export const GenericPlanSectionMovementAddedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_SECTION_MOVEMENT_ADDED_EVENT",
  payload: { planId, planSectionId, movementId, movementName, requesterId: userId },
} satisfies Plans.Events.PlanSectionMovementAddedEventType;

export const GenericPlanSectionMovementAddedEventSecond = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_SECTION_MOVEMENT_ADDED_EVENT",
  payload: {
    planId,
    planSectionId,
    movementId: anotherMovementId,
    movementName: anotherMovementName,
    requesterId: userId,
  },
} satisfies Plans.Events.PlanSectionMovementAddedEventType;

export const GenericMovementExerciseInstructionAddedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 3,
  commit,
  name: "PLAN_SECTION_EXERCISE_INSTRUCTION_ADDED_EVENT",
  payload: {
    planId,
    planSectionId,
    movementId,
    exerciseInstruction: otherExerciseInstructionWithAnotherExercise,
    requesterId: userId,
  },
} satisfies Plans.Events.PlanSectionExerciseInstructionAddedEventType;

export const GenericPlanSectionMovementRenamedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_SECTION_MOVEMENT_RENAMED_EVENT",
  payload: { planId, planSectionId, movementId, movementName: anotherMovementName, requesterId: userId },
} satisfies Plans.Events.PlanSectionMovementRenamedEventType;

export const GenericPlanSectionMovementMovedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_SECTION_MOVEMENT_MOVED_EVENT",
  payload: { planId, planSectionId, movementId, position: anotherMovementPosition, requesterId: userId },
} satisfies Plans.Events.PlanSectionMovementMovedEventType;

export const GenericPlanSectionMovementRemovedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_SECTION_MOVEMENT_REMOVED_EVENT",
  payload: { planId, planSectionId, movementId, requesterId: userId },
} satisfies Plans.Events.PlanSectionMovementRemovedEventType;

export const GenericPlanSectionMovementExerciseInstructionMovedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: planStream,
  version: 1,
  commit,
  name: "PLAN_SECTION_MOVEMENT_EXERCISE_INSTRUCTION_MOVED_EVENT",
  payload: {
    planId,
    planSectionId,
    movementId,
    exerciseInstructionId,
    position: anotherExerciseInstructionPosition,
    requesterId: userId,
  },
} satisfies Plans.Events.PlanSectionMovementExerciseInstructionMovedEventType;

export const planWithSectionHistory = [GenericPlanCreatedEvent, GenericPlanSectionCreatedEvent];

export const planWithExerciseInstructionHistory = [
  ...planWithSectionHistory,
  GenericPlanSectionExerciseInstructionAddedEvent,
];

export const planWithLinearExerciseInstructionHistory = [
  ...planWithSectionHistory,
  GenericPlanSectionExerciseInstructionAddedEventLinear,
];

export const planWithMovementHistory = [
  ...planWithSectionHistory,
  GenericPlanSectionMovementAddedEvent,
  GenericPlanSectionExerciseInstructionAddedEvent,
];

export const planWithTwoMovementsHistory = [
  ...planWithMovementHistory,
  GenericPlanSectionMovementAddedEventSecond,
  GenericPlanSectionExerciseInstructionAddedEventThird,
];

export const planWithTwoExerciseMovementHistory = [
  ...planWithMovementHistory,
  GenericMovementExerciseInstructionAddedEvent,
];

export const planArchivedHistory = [GenericPlanCreatedEvent, GenericPlanArchivedEvent];

export const planFinalizedHistory = [GenericPlanCreatedEvent, GenericPlanFinalizedEvent];

export const planHistoryExercises = [
  { id: exerciseId, name: exerciseName },
  { id: anotherExerciseId, name: anotherExerciseName },
];

export const planHistoryResponse: Plans.Queries.PlanHistoryGetResponse = {
  data: {
    entries: [
      {
        name: "PLAN_CREATED_EVENT",
        details: { planName },
        sequence: tools.Int.nonNegative(0),
        createdAt: T0.ms,
      },
    ],
    next: null,
  },
};
