import * as bg from "@bgord/bun";
import { languages } from "+languages";
import * as ExercisesCommandHandlers from "+exercises/command-handlers";
import * as ExercisesCommands from "+exercises/commands";
import type { BootstrapType } from "+infra/bootstrap";
import * as MeasurementsCommandHandlers from "+measurements/command-handlers";
import * as MeasurementsCommands from "+measurements/commands";
import * as PlansCommandHandlers from "+plans/command-handlers";
import * as PlansCommands from "+plans/commands";
import * as PreferencesVO from "+preferences/value-objects";
import * as WorkoutsCommandHandlers from "+workouts/command-handlers";
import * as WorkoutsCommands from "+workouts/commands";

export function registerCommandHandlers({ Adapters, Tools }: BootstrapType) {
  const deps = { ...Adapters.System, ...Tools };

  // Exercises ==============================================================
  Tools.CommandBus.on(
    ExercisesCommands.EXERCISE_ADD_COMMAND,
    ExercisesCommandHandlers.handleExerciseAddCommand({
      ...deps,
      GetExerciseNameCountQuery: Adapters.Exercises.GetExerciseNameCountQuery,
    }),
  );
  Tools.CommandBus.on(
    ExercisesCommands.EXERCISE_UPDATE_COMMAND,
    ExercisesCommandHandlers.handleExerciseUpdateCommand({
      ...deps,
      GetExerciseQuery: Adapters.Exercises.GetExerciseQuery,
      GetExerciseNameCountQuery: Adapters.Exercises.GetExerciseNameCountQuery,
    }),
  );
  Tools.CommandBus.on(
    ExercisesCommands.EXERCISE_IMAGE_CHANGE_COMMAND,
    ExercisesCommandHandlers.handleExerciseImageChangeCommand({
      ...deps,
      GetExerciseQuery: Adapters.Exercises.GetExerciseQuery,
    }),
  );
  Tools.CommandBus.on(
    ExercisesCommands.EXERCISE_LOAD_STEP_SET_COMMAND,
    ExercisesCommandHandlers.handleExerciseLoadStepSetCommand({
      ...deps,
      GetExerciseQuery: Adapters.Exercises.GetExerciseQuery,
    }),
  );
  Tools.CommandBus.on(
    ExercisesCommands.EXERCISE_DELETE_COMMAND,
    ExercisesCommandHandlers.handleExerciseDeleteCommand({
      ...deps,
      GetExerciseQuery: Adapters.Exercises.GetExerciseQuery,
      GetExerciseUsageCountQuery: Adapters.Exercises.GetExerciseUsageCountQuery,
    }),
  );

  Tools.CommandBus.on(
    ExercisesCommands.EXERCISE_CATEGORY_ADD_COMMAND,
    ExercisesCommandHandlers.handleExerciseCategoryAddCommand({
      ...deps,
      GetExerciseCategoryNameCountQuery: Adapters.Exercises.GetExerciseCategoryNameCountQuery,
    }),
  );
  Tools.CommandBus.on(
    ExercisesCommands.EXERCISE_CATEGORY_RENAME_COMMAND,
    ExercisesCommandHandlers.handleExerciseCategoryRenameCommand({
      ...deps,
      GetExerciseCategoryQuery: Adapters.Exercises.GetExerciseCategoryQuery,
      GetExerciseCategoryNameCountQuery: Adapters.Exercises.GetExerciseCategoryNameCountQuery,
    }),
  );
  Tools.CommandBus.on(
    ExercisesCommands.EXERCISE_CATEGORY_DELETE_COMMAND,
    ExercisesCommandHandlers.handleExerciseCategoryDeleteCommand({
      ...deps,
      GetExerciseCategoryQuery: Adapters.Exercises.GetExerciseCategoryQuery,
    }),
  );

  Tools.CommandBus.on(
    ExercisesCommands.EXERCISE_ASSIGN_CATEGORY_COMMAND,
    ExercisesCommandHandlers.handleExerciseAssignCategoryCommand({
      ...deps,
      GetExerciseQuery: Adapters.Exercises.GetExerciseQuery,
      GetExerciseCategoryQuery: Adapters.Exercises.GetExerciseCategoryQuery,
      ListCategoriesAssignedToExerciseQuery: Adapters.Exercises.ListCategoriesAssignedToExerciseQuery,
    }),
  );
  Tools.CommandBus.on(
    ExercisesCommands.EXERCISE_CATEGORY_ROLE_SET_COMMAND,
    ExercisesCommandHandlers.handleExerciseCategoryRoleSetCommand({
      ...deps,
      GetExerciseQuery: Adapters.Exercises.GetExerciseQuery,
      ListCategoriesAssignedToExerciseQuery: Adapters.Exercises.ListCategoriesAssignedToExerciseQuery,
    }),
  );
  Tools.CommandBus.on(
    ExercisesCommands.EXERCISE_UNASSIGN_CATEGORY_COMMAND,
    ExercisesCommandHandlers.handleExerciseUnassignCategoryCommand({
      ...deps,
      GetExerciseQuery: Adapters.Exercises.GetExerciseQuery,
      GetExerciseCategoryQuery: Adapters.Exercises.GetExerciseCategoryQuery,
      ListCategoriesAssignedToExerciseQuery: Adapters.Exercises.ListCategoriesAssignedToExerciseQuery,
    }),
  );

  // Plans ==================================================================
  Tools.CommandBus.on(
    PlansCommands.PLAN_CREATE_COMMAND,
    PlansCommandHandlers.handlePlanCreateCommand({
      ...deps,
      repo: Adapters.Plans.PlanRepository,
      GetPlanNameForOwnerCountQuery: Adapters.Plans.GetPlanNameForOwnerCountQuery,
      GetPlanEditableForOwnerCountQuery: Adapters.Plans.GetPlanEditableForOwnerCountQuery,
    }),
  );
  Tools.CommandBus.on(
    PlansCommands.PLAN_SECTION_CREATE_COMMAND,
    PlansCommandHandlers.handlePlanSectionCreateCommand({ ...deps, repo: Adapters.Plans.PlanRepository }),
  );
  Tools.CommandBus.on(
    PlansCommands.PLAN_SECTION_RENAME_COMMAND,
    PlansCommandHandlers.handlePlanSectionRenameCommand({ ...deps, repo: Adapters.Plans.PlanRepository }),
  );
  Tools.CommandBus.on(
    PlansCommands.PLAN_SECTION_WARMUP_SET_COMMAND,
    PlansCommandHandlers.handlePlanSectionWarmupSetCommand({ ...deps, repo: Adapters.Plans.PlanRepository }),
  );
  Tools.CommandBus.on(
    PlansCommands.PLAN_SECTION_COOLDOWN_SET_COMMAND,
    PlansCommandHandlers.handlePlanSectionCooldownSetCommand({
      ...deps,
      repo: Adapters.Plans.PlanRepository,
    }),
  );
  Tools.CommandBus.on(
    PlansCommands.PLAN_SECTION_REMOVE_COMMAND,
    PlansCommandHandlers.handlePlanSectionRemoveCommand({ ...deps, repo: Adapters.Plans.PlanRepository }),
  );
  Tools.CommandBus.on(
    PlansCommands.PLAN_ARCHIVE_COMMAND,
    PlansCommandHandlers.handlePlanArchiveCommand({ ...deps, repo: Adapters.Plans.PlanRepository }),
  );
  Tools.CommandBus.on(
    PlansCommands.PLAN_FINALIZE_COMMAND,
    PlansCommandHandlers.handlePlanFinalizeCommand({ ...deps, repo: Adapters.Plans.PlanRepository }),
  );
  Tools.CommandBus.on(
    PlansCommands.PLAN_RESTORE_COMMAND,
    PlansCommandHandlers.handlePlanRestoreCommand({
      ...deps,
      repo: Adapters.Plans.PlanRepository,
      GetPlanEditableForOwnerCountQuery: Adapters.Plans.GetPlanEditableForOwnerCountQuery,
    }),
  );
  Tools.CommandBus.on(
    PlansCommands.PLAN_REMOVE_COMMAND,
    PlansCommandHandlers.handlePlanRemoveCommand({ ...deps, repo: Adapters.Plans.PlanRepository }),
  );
  Tools.CommandBus.on(
    PlansCommands.PLAN_EDITING_ENABLE_COMMAND,
    PlansCommandHandlers.handlePlanEditingEnableCommand({ ...deps, repo: Adapters.Plans.PlanRepository }),
  );
  Tools.CommandBus.on(
    PlansCommands.PLAN_RENAME_COMMAND,
    PlansCommandHandlers.handlePlanRenameCommand({
      ...deps,
      repo: Adapters.Plans.PlanRepository,
      GetPlanNameForOwnerCountQuery: Adapters.Plans.GetPlanNameForOwnerCountQuery,
    }),
  );
  Tools.CommandBus.on(
    PlansCommands.PLAN_DESCRIPTION_SET_COMMAND,
    PlansCommandHandlers.handlePlanDescriptionSetCommand({ ...deps, repo: Adapters.Plans.PlanRepository }),
  );
  Tools.CommandBus.on(
    PlansCommands.PLAN_SECTION_EXERCISE_INSTRUCTION_ADD_COMMAND,
    PlansCommandHandlers.handlePlanSectionExerciseInstructionAddCommand({
      ...deps,
      repo: Adapters.Plans.PlanRepository,
      GetExerciseOHQ: Adapters.Exercises.GetExerciseQuery,
    }),
  );
  Tools.CommandBus.on(
    PlansCommands.PLAN_SECTION_EXERCISE_INSTRUCTION_REMOVE_COMMAND,
    PlansCommandHandlers.handlePlanSectionExerciseInstructionRemoveCommand({
      ...deps,
      repo: Adapters.Plans.PlanRepository,
    }),
  );
  Tools.CommandBus.on(
    PlansCommands.PLAN_SECTION_EXERCISE_INSTRUCTION_UPDATE_COMMAND,
    PlansCommandHandlers.handlePlanSectionExerciseInstructionUpdateCommand({
      ...deps,
      repo: Adapters.Plans.PlanRepository,
      GetExerciseOHQ: Adapters.Exercises.GetExerciseQuery,
    }),
  );
  Tools.CommandBus.on(
    PlansCommands.PLAN_SECTION_EXERCISE_INSTRUCTION_MOVE_COMMAND,
    PlansCommandHandlers.handlePlanSectionExerciseInstructionMoveCommand({
      ...deps,
      repo: Adapters.Plans.PlanRepository,
    }),
  );
  Tools.CommandBus.on(
    PlansCommands.PLAN_SECTION_MOVEMENT_ADD_COMMAND,
    PlansCommandHandlers.handlePlanSectionMovementAddCommand({
      ...deps,
      repo: Adapters.Plans.PlanRepository,
      GetExerciseOHQ: Adapters.Exercises.GetExerciseQuery,
    }),
  );
  Tools.CommandBus.on(
    PlansCommands.PLAN_SECTION_MOVEMENT_RENAME_COMMAND,
    PlansCommandHandlers.handlePlanSectionMovementRenameCommand({
      ...deps,
      repo: Adapters.Plans.PlanRepository,
    }),
  );
  Tools.CommandBus.on(
    PlansCommands.PLAN_SECTION_MOVEMENT_MOVE_COMMAND,
    PlansCommandHandlers.handlePlanSectionMovementMoveCommand({
      ...deps,
      repo: Adapters.Plans.PlanRepository,
    }),
  );
  Tools.CommandBus.on(
    PlansCommands.PLAN_SECTION_MOVEMENT_REMOVE_COMMAND,
    PlansCommandHandlers.handlePlanSectionMovementRemoveCommand({
      ...deps,
      repo: Adapters.Plans.PlanRepository,
    }),
  );
  Tools.CommandBus.on(
    PlansCommands.PLAN_SECTION_MOVEMENT_EXERCISE_INSTRUCTION_ADD_COMMAND,
    PlansCommandHandlers.handlePlanSectionMovementExerciseInstructionAddCommand({
      ...deps,
      repo: Adapters.Plans.PlanRepository,
      GetExerciseOHQ: Adapters.Exercises.GetExerciseQuery,
    }),
  );
  Tools.CommandBus.on(
    PlansCommands.PLAN_SECTION_MOVEMENT_EXERCISE_INSTRUCTION_MOVE_COMMAND,
    PlansCommandHandlers.handlePlanSectionMovementExerciseInstructionMoveCommand({
      ...deps,
      repo: Adapters.Plans.PlanRepository,
    }),
  );

  // Preferences ============================================================
  Tools.CommandBus.on(
    bg.Preferences.Commands.SET_USER_LANGUAGE_COMMAND,
    bg.Preferences.CommandHandlers.handleSetUserLanguageCommand(languages, {
      ...deps,
      UserLanguageQuery: Adapters.Preferences.UserLanguageQuery,
    }),
  );

  Tools.CommandBus.on(
    bg.Preferences.Commands.UPDATE_PROFILE_AVATAR_COMMAND,
    bg.Preferences.CommandHandlers.handleUpdateProfileAvatarCommand(PreferencesVO.ProfileAvatar, deps),
  );

  Tools.CommandBus.on(
    bg.Preferences.Commands.REMOVE_PROFILE_AVATAR_COMMAND,
    bg.Preferences.CommandHandlers.handleRemoveProfileAvatarCommand(PreferencesVO.ProfileAvatar, deps),
  );

  Tools.CommandBus.on(
    bg.Preferences.Commands.SET_PREFERENCE_COMMAND,
    bg.Preferences.CommandHandlers.handleSetPreferenceCommand(PreferencesVO.PreferenceDefinitions, {
      ...deps,
      PreferenceReader: Adapters.Preferences.PreferenceReader,
    }),
  );

  // Workouts ===============================================================
  Tools.CommandBus.on(
    WorkoutsCommands.WORKOUT_CREATE_COMMAND,
    WorkoutsCommandHandlers.handleWorkoutCreateCommand({
      ...deps,
      repo: Adapters.Workouts.WorkoutRepository,
      GetFinalizedPlanOHQ: Adapters.Plans.GetFinalizedPlanQuery,
      GetWorkoutStatusForOwnerCountQuery: Adapters.Workouts.GetWorkoutStatusForOwnerCountQuery,
    }),
  );
  Tools.CommandBus.on(
    WorkoutsCommands.WORKOUT_EXERCISE_ADD_COMMAND,
    WorkoutsCommandHandlers.handleWorkoutExerciseAddCommand({
      ...deps,
      repo: Adapters.Workouts.WorkoutRepository,
      GetExerciseOHQ: Adapters.Exercises.GetExerciseQuery,
    }),
  );
  Tools.CommandBus.on(
    WorkoutsCommands.WORKOUT_EXERCISE_REMOVE_COMMAND,
    WorkoutsCommandHandlers.handleWorkoutExerciseRemoveCommand({
      ...deps,
      repo: Adapters.Workouts.WorkoutRepository,
    }),
  );
  Tools.CommandBus.on(
    WorkoutsCommands.WORKOUT_EXERCISE_MOVE_COMMAND,
    WorkoutsCommandHandlers.handleWorkoutExerciseMoveCommand({
      ...deps,
      repo: Adapters.Workouts.WorkoutRepository,
    }),
  );
  Tools.CommandBus.on(
    WorkoutsCommands.WORKOUT_EXERCISE_SET_TARGET_COMMAND,
    WorkoutsCommandHandlers.handleWorkoutExerciseSetTargetCommand({
      ...deps,
      repo: Adapters.Workouts.WorkoutRepository,
    }),
  );
  Tools.CommandBus.on(
    WorkoutsCommands.WORKOUT_START_COMMAND,
    WorkoutsCommandHandlers.handleWorkoutStartCommand({
      ...deps,
      repo: Adapters.Workouts.WorkoutRepository,
      GetWorkoutStatusForOwnerCountQuery: Adapters.Workouts.GetWorkoutStatusForOwnerCountQuery,
    }),
  );
  Tools.CommandBus.on(
    WorkoutsCommands.WORKOUT_SET_LOG_COMMAND,
    WorkoutsCommandHandlers.handleWorkoutSetLogCommand({
      ...deps,
      repo: Adapters.Workouts.WorkoutRepository,
    }),
  );
  Tools.CommandBus.on(
    WorkoutsCommands.WORKOUT_COMPLETE_COMMAND,
    WorkoutsCommandHandlers.handleWorkoutCompleteCommand({
      ...deps,
      repo: Adapters.Workouts.WorkoutRepository,
    }),
  );
  Tools.CommandBus.on(
    WorkoutsCommands.WORKOUT_SET_CORRECT_COMMAND,
    WorkoutsCommandHandlers.handleWorkoutSetCorrectCommand({
      ...deps,
      repo: Adapters.Workouts.WorkoutRepository,
    }),
  );
  Tools.CommandBus.on(
    WorkoutsCommands.WORKOUT_SET_REMOVE_COMMAND,
    WorkoutsCommandHandlers.handleWorkoutSetRemoveCommand({
      ...deps,
      repo: Adapters.Workouts.WorkoutRepository,
    }),
  );
  Tools.CommandBus.on(
    WorkoutsCommands.WORKOUT_DISCARD_COMMAND,
    WorkoutsCommandHandlers.handleWorkoutDiscardCommand({
      ...deps,
      repo: Adapters.Workouts.WorkoutRepository,
    }),
  );
  Tools.CommandBus.on(
    WorkoutsCommands.WORKOUT_NOTE_SET_COMMAND,
    WorkoutsCommandHandlers.handleWorkoutNoteSetCommand({
      ...deps,
      repo: Adapters.Workouts.WorkoutRepository,
    }),
  );
  Tools.CommandBus.on(
    WorkoutsCommands.WORKOUT_RESCHEDULE_COMMAND,
    WorkoutsCommandHandlers.handleWorkoutRescheduleCommand({
      ...deps,
      repo: Adapters.Workouts.WorkoutRepository,
    }),
  );

  // Body parts ============================================================
  Tools.CommandBus.on(
    MeasurementsCommands.BODY_PART_DEFINE_COMMAND,
    MeasurementsCommandHandlers.handleBodyPartDefineCommand({
      ...deps,
      GetBodyPartNameCountQuery: Adapters.Measurements.GetBodyPartNameCountQuery,
    }),
  );
  Tools.CommandBus.on(
    MeasurementsCommands.BODY_PART_RENAME_COMMAND,
    MeasurementsCommandHandlers.handleBodyPartRenameCommand({
      ...deps,
      GetBodyPartQuery: Adapters.Measurements.GetBodyPartQuery,
      GetBodyPartNameCountQuery: Adapters.Measurements.GetBodyPartNameCountQuery,
    }),
  );
  Tools.CommandBus.on(
    MeasurementsCommands.BODY_PART_DESCRIPTION_SET_COMMAND,
    MeasurementsCommandHandlers.handleBodyPartDescriptionSetCommand({
      ...deps,
      GetBodyPartQuery: Adapters.Measurements.GetBodyPartQuery,
    }),
  );
  Tools.CommandBus.on(
    MeasurementsCommands.BODY_PART_DELETE_COMMAND,
    MeasurementsCommandHandlers.handleBodyPartDeleteCommand({
      ...deps,
      GetBodyPartQuery: Adapters.Measurements.GetBodyPartQuery,
    }),
  );
  Tools.CommandBus.on(
    MeasurementsCommands.BODY_PART_MEASURE_COMMAND,
    MeasurementsCommandHandlers.handleBodyPartMeasureCommand({
      ...deps,
      GetBodyPartQuery: Adapters.Measurements.GetBodyPartQuery,
    }),
  );
  Tools.CommandBus.on(
    MeasurementsCommands.BODY_PART_MEASUREMENT_CORRECT_COMMAND,
    MeasurementsCommandHandlers.handleBodyPartMeasurementCorrectCommand({
      ...deps,
      GetBodyPartMeasurementQuery: Adapters.Measurements.GetBodyPartMeasurementQuery,
      GetBodyPartQuery: Adapters.Measurements.GetBodyPartQuery,
    }),
  );
  Tools.CommandBus.on(
    MeasurementsCommands.BODY_PART_MEASUREMENT_REMOVE_COMMAND,
    MeasurementsCommandHandlers.handleBodyPartMeasurementRemoveCommand({
      ...deps,
      GetBodyPartMeasurementQuery: Adapters.Measurements.GetBodyPartMeasurementQuery,
    }),
  );
  Tools.CommandBus.on(
    MeasurementsCommands.BODY_PART_MEASUREMENTS_IMPORT_COMMAND,
    MeasurementsCommandHandlers.handleBodyPartMeasurementsImportCommand({
      ...deps,
      GetBodyPartByNameQuery: Adapters.Measurements.GetBodyPartByNameQuery,
    }),
  );

  // Body weight ============================================================
  Tools.CommandBus.on(
    MeasurementsCommands.BODY_WEIGHT_MEASURE_COMMAND,
    MeasurementsCommandHandlers.handleBodyWeightMeasureCommand(deps),
  );
  Tools.CommandBus.on(
    MeasurementsCommands.BODY_WEIGHT_MEASUREMENTS_IMPORT_COMMAND,
    MeasurementsCommandHandlers.handleBodyWeightMeasurementsImportCommand(deps),
  );
  Tools.CommandBus.on(
    MeasurementsCommands.BODY_WEIGHT_MEASUREMENT_CORRECT_COMMAND,
    MeasurementsCommandHandlers.handleBodyWeightMeasurementCorrectCommand({
      ...deps,
      GetBodyWeightMeasurementQuery: Adapters.Measurements.GetBodyWeightMeasurementQuery,
    }),
  );
  Tools.CommandBus.on(
    MeasurementsCommands.BODY_WEIGHT_MEASUREMENT_REMOVE_COMMAND,
    MeasurementsCommandHandlers.handleBodyWeightMeasurementRemoveCommand({
      ...deps,
      GetBodyWeightMeasurementQuery: Adapters.Measurements.GetBodyWeightMeasurementQuery,
    }),
  );
  Tools.CommandBus.on(
    MeasurementsCommands.BODY_WEIGHT_REFERENCE_SET_COMMAND,
    MeasurementsCommandHandlers.handleBodyWeightReferenceSetCommand({
      ...deps,
      GetBodyWeightMeasurementQuery: Adapters.Measurements.GetBodyWeightMeasurementQuery,
    }),
  );

  // Daily steps ============================================================
  Tools.CommandBus.on(
    MeasurementsCommands.DAILY_STEPS_RECORD_COMMAND,
    MeasurementsCommandHandlers.handleDailyStepsRecordCommand(deps),
  );
  Tools.CommandBus.on(
    MeasurementsCommands.DAILY_STEPS_IMPORT_COMMAND,
    MeasurementsCommandHandlers.handleDailyStepsImportCommand(deps),
  );
  Tools.CommandBus.on(
    MeasurementsCommands.DAILY_STEPS_REMOVE_COMMAND,
    MeasurementsCommandHandlers.handleDailyStepsRemoveCommand({
      ...deps,
      GetDailyStepsQuery: Adapters.Measurements.GetDailyStepsQuery,
    }),
  );
  Tools.CommandBus.on(
    MeasurementsCommands.DAILY_STEPS_GOAL_SET_COMMAND,
    MeasurementsCommandHandlers.handleDailyStepsGoalSetCommand({
      ...deps,
      GetDailyStepsGoalQuery: Adapters.Measurements.GetDailyStepsGoalQuery,
    }),
  );
}
