import * as bg from "@bgord/bun";
import type * as ExercisesCommands from "+exercises/commands";
import type * as MeasurementsCommands from "+measurements/commands";
import type * as PlansCommands from "+plans/commands";
import type * as WorkoutsCommands from "+workouts/commands";

type Dependencies = { Logger: bg.LoggerPort; Clock: bg.ClockPort };

type AcceptedCommand =
  | ExercisesCommands.ExerciseAddCommandType
  | ExercisesCommands.ExerciseUpdateCommandType
  | ExercisesCommands.ExerciseImageChangeCommandType
  | ExercisesCommands.ExerciseLoadStepSetCommandType
  | ExercisesCommands.ExerciseDeleteCommandType
  | ExercisesCommands.ExerciseCategoryAddCommandType
  | ExercisesCommands.ExerciseCategoryDeleteCommandType
  | ExercisesCommands.ExerciseCategoryRenameCommandType
  | ExercisesCommands.ExerciseAssignCategoryCommandType
  | ExercisesCommands.ExerciseCategoryRoleSetCommandType
  | ExercisesCommands.ExerciseUnassignCategoryCommandType
  | PlansCommands.PlanCreateCommandType
  | PlansCommands.PlanSectionCreateCommandType
  | PlansCommands.PlanSectionRemoveCommandType
  | PlansCommands.PlanSectionRenameCommandType
  | PlansCommands.PlanSectionWarmupSetCommandType
  | PlansCommands.PlanSectionCooldownSetCommandType
  | PlansCommands.PlanArchiveCommandType
  | PlansCommands.PlanFinalizeCommandType
  | PlansCommands.PlanRestoreCommandType
  | PlansCommands.PlanRemoveCommandType
  | PlansCommands.PlanEditingEnableCommandType
  | PlansCommands.PlanRenameCommandType
  | PlansCommands.PlanDescriptionSetCommandType
  | PlansCommands.PlanSectionExerciseInstructionAddCommandType
  | PlansCommands.PlanSectionExerciseInstructionRemoveCommandType
  | PlansCommands.PlanSectionExerciseInstructionUpdateCommandType
  | PlansCommands.PlanSectionExerciseInstructionMoveCommandType
  | PlansCommands.PlanSectionMovementExerciseInstructionMoveCommandType
  | PlansCommands.PlanSectionMovementExerciseInstructionAddCommandType
  | PlansCommands.PlanSectionMovementRemoveCommandType
  | PlansCommands.PlanSectionMovementMoveCommandType
  | PlansCommands.PlanSectionMovementRenameCommandType
  | PlansCommands.PlanSectionMovementAddCommandType
  | bg.Preferences.Commands.SetUserLanguageCommandType
  | bg.Preferences.Commands.UpdateProfileAvatarCommandType
  | bg.Preferences.Commands.RemoveProfileAvatarCommandType
  | bg.Preferences.Commands.SetPreferenceCommandType
  | WorkoutsCommands.WorkoutCreateCommandType
  | WorkoutsCommands.WorkoutExerciseAddCommandType
  | WorkoutsCommands.WorkoutExerciseRemoveCommandType
  | WorkoutsCommands.WorkoutExerciseMoveCommandType
  | WorkoutsCommands.WorkoutExerciseSetTargetCommandType
  | WorkoutsCommands.WorkoutStartCommandType
  | WorkoutsCommands.WorkoutSetLogCommandType
  | WorkoutsCommands.WorkoutCompleteCommandType
  | WorkoutsCommands.WorkoutDiscardCommandType
  | WorkoutsCommands.WorkoutSetCorrectCommandType
  | WorkoutsCommands.WorkoutSetRemoveCommandType
  | WorkoutsCommands.WorkoutNoteSetCommandType
  | WorkoutsCommands.WorkoutRescheduleCommandType
  | MeasurementsCommands.BodyPartDefineCommandType
  | MeasurementsCommands.BodyPartRenameCommandType
  | MeasurementsCommands.BodyPartDescriptionSetCommandType
  | MeasurementsCommands.BodyPartDeleteCommandType
  | MeasurementsCommands.BodyPartMeasureCommandType
  | MeasurementsCommands.BodyPartMeasurementCorrectCommandType
  | MeasurementsCommands.BodyPartMeasurementRemoveCommandType
  | MeasurementsCommands.BodyPartMeasurementsImportCommandType
  | MeasurementsCommands.BodyWeightMeasureCommandType
  | MeasurementsCommands.BodyWeightMeasurementsImportCommandType
  | MeasurementsCommands.BodyWeightMeasurementCorrectCommandType
  | MeasurementsCommands.BodyWeightMeasurementRemoveCommandType
  | MeasurementsCommands.BodyWeightReferenceSetCommandType
  | MeasurementsCommands.DailyStepsGoalSetCommandType
  | MeasurementsCommands.DailyStepsImportCommandType
  | MeasurementsCommands.DailyStepsRecordCommandType
  | MeasurementsCommands.DailyStepsRemoveCommandType;

export function createCommandBus(deps: Dependencies): bg.CommandBusPort<AcceptedCommand> {
  const inMemory = new bg.CommandBusInMemoryAdapter<AcceptedCommand>();
  const inner = new bg.CommandBusStrictAdapter<AcceptedCommand>({ inner: inMemory });

  return new bg.CommandBusWithLoggerAdapter<AcceptedCommand>({ inner, ...deps });
}
