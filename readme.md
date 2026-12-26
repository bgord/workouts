# workouts

[![Build](https://github.com/bgord/workouts/actions/workflows/server-build.yml/badge.svg)](https://github.com/bgord/workouts/actions/workflows/server-build.yml)

[![Healthcheck](https://github.com/bgord/workouts/actions/workflows/healthcheck.yml/badge.svg)](https://github.com/bgord/workouts/actions/workflows/healthcheck.yml)

## Configuration:

Clone the repository

```
git clone git@github.com:bgord/workouts.git --recurse-submodules
```

Install packages

```
bun i
```

Create env files

```
cp .env.example .env.local
cp .env.example .env.test
```

Start the app

```
./bgord-scripts/server-start-local.sh
```

Run the tests

```
./bgord-scripts/test.sh
```

Generate production master key

Master key file should include 64 hex characters

```
bun run bgord-scripts/secrets-encrypt.ts --master-key /run/master-key.txt --input /project/path/.env.production --output /project/path/infra/secrets.enc
```

## Bounded contexts:

```mermaid
graph LR
  exercises --> auth
  measurements --> auth
  notifications --> auth
  notifications --> measurements
  notifications --> preferences
  notifications --> workouts
  plans --> auth
  plans --> exercises
  preferences --> auth
  statistics --> auth
  statistics --> exercises
  statistics --> workouts
  workouts --> auth
  workouts --> exercises
  workouts --> plans
```

## Domain:

```
modules/
├── auth
│   ├── events
│   ├── open-host-queries
│   ├── services
│   │   ├── call-to-action-notification.ts
│   │   ├── email-verification-notification-composer.ts
│   │   └── password-reset-notification-composer.ts
│   └── value-objects
│       ├── admin-user-id.ts
│       ├── password.ts
│       └── user-id.ts
├── exercises
│   ├── command-handlers
│   │   ├── handleExerciseAddCommand.ts
│   │   ├── handleExerciseAssignCategoryCommand.ts
│   │   ├── handleExerciseCategoryAddCommand.ts
│   │   ├── handleExerciseCategoryDeleteCommand.ts
│   │   ├── handleExerciseCategoryRenameCommand.ts
│   │   ├── handleExerciseCategoryRoleSetCommand.ts
│   │   ├── handleExerciseDeleteCommand.ts
│   │   ├── handleExerciseImageChangeCommand.ts
│   │   ├── handleExerciseLoadStepSetCommand.ts
│   │   ├── handleExerciseUnassignCategoryCommand.ts
│   │   ├── handleExerciseUpdateCommand.ts
│   ├── commands
│   │   ├── EXERCISE_ADD_COMMAND.ts
│   │   ├── EXERCISE_ASSIGN_CATEGORY_COMMAND.ts
│   │   ├── EXERCISE_CATEGORY_ADD_COMMAND.ts
│   │   ├── EXERCISE_CATEGORY_DELETE_COMMAND.ts
│   │   ├── EXERCISE_CATEGORY_RENAME_COMMAND.ts
│   │   ├── EXERCISE_CATEGORY_ROLE_SET_COMMAND.ts
│   │   ├── EXERCISE_DELETE_COMMAND.ts
│   │   ├── EXERCISE_IMAGE_CHANGE_COMMAND.ts
│   │   ├── EXERCISE_LOAD_STEP_SET_COMMAND.ts
│   │   ├── EXERCISE_UNASSIGN_CATEGORY_COMMAND.ts
│   │   ├── EXERCISE_UPDATE_COMMAND.ts
│   ├── events
│   │   ├── EXERCISE_ADDED_EVENT.ts
│   │   ├── EXERCISE_CATEGORY_ADDED_EVENT.ts
│   │   ├── EXERCISE_CATEGORY_ASSIGNED_EVENT.ts
│   │   ├── EXERCISE_CATEGORY_DELETED_EVENT.ts
│   │   ├── EXERCISE_CATEGORY_RENAMED_EVENT.ts
│   │   ├── EXERCISE_CATEGORY_ROLE_SET_EVENT.ts
│   │   ├── EXERCISE_CATEGORY_UNASSIGNED_EVENT.ts
│   │   ├── EXERCISE_DELETED_EVENT.ts
│   │   ├── EXERCISE_IMAGE_CHANGED_EVENT.ts
│   │   ├── EXERCISE_LOAD_STEP_SET_EVENT.ts
│   │   ├── EXERCISE_UPDATED_EVENT.ts
│   ├── invariants
│   │   ├── catalog-is-managed-by-admin.ts
│   │   ├── exercise-category-exists.ts
│   │   ├── exercise-category-limit.ts
│   │   ├── exercise-category-name-has-changed.ts
│   │   ├── exercise-category-name-is-unique.ts
│   │   ├── exercise-category-role-has-changed.ts
│   │   ├── exercise-exists.ts
│   │   ├── exercise-has-changed.ts
│   │   ├── exercise-image-constraints.ts
│   │   ├── exercise-is-assigned-to-category.ts
│   │   ├── exercise-is-not-assigned-to-category.ts
│   │   ├── exercise-is-not-used.ts
│   │   ├── exercise-load-step-has-changed.ts
│   │   ├── exercise-load-step-is-applicable.ts
│   │   ├── exercise-name-is-unique.ts
│   ├── open-host-queries
│   ├── policies
│   │   ├── exercise-deleter.ts
│   ├── queries
│   │   ├── get-exercise-category-name-count.ts
│   │   ├── get-exercise-category.ts
│   │   ├── get-exercise-name-count.ts
│   │   ├── get-exercise-usage-count.ts
│   │   ├── get-exercise-with-categories.ts
│   │   ├── get-exercise.ts
│   │   ├── list-categories-assigned-to-exercise.ts
│   │   ├── list-exercise-categories.ts
│   │   ├── list-exercises-for-catalog.ts
│   │   └── list-exercises-with-categories.ts
│   ├── services
│   │   ├── exercise-category-list-actions.ts
│   │   ├── exercise-get-actions.ts
│   │   ├── exercise-list-actions.ts
│   └── value-objects
│       ├── exercise-catalog-entry.ts
│       ├── exercise-catalog.ts
│       ├── exercise-category-assignment.ts
│       ├── exercise-category-id.ts
│       ├── exercise-category-name.ts
│       ├── exercise-category-name.validation.ts
│       ├── exercise-category-role-options.ts
│       ├── exercise-category-role-weight.ts
│       ├── exercise-category-role.ts
│       ├── exercise-category-stream.ts
│       ├── exercise-category-with-exercise-names.ts
│       ├── exercise-category.ts
│       ├── exercise-description.ts
│       ├── exercise-description.validation.ts
│       ├── exercise-id.ts
│       ├── exercise-image.ts
│       ├── exercise-laterality-options.ts
│       ├── exercise-laterality.ts
│       ├── exercise-load-step-applicability.ts
│       ├── exercise-load-step-options.ts
│       ├── exercise-load-step.ts
│       ├── exercise-name.ts
│       ├── exercise-name.validation.ts
│       ├── exercise-resistance-options.ts
│       ├── exercise-resistance.ts
│       ├── exercise-stream.ts
│       ├── exercise-with-categories.ts
│       ├── exercise.ts
├── languages.ts
├── measurements
│   ├── command-handlers
│   │   ├── handleBodyPartDefineCommand.ts
│   │   ├── handleBodyPartDeleteCommand.ts
│   │   ├── handleBodyPartDescriptionSetCommand.ts
│   │   ├── handleBodyPartMeasureCommand.ts
│   │   ├── handleBodyPartMeasurementCorrectCommand.ts
│   │   ├── handleBodyPartMeasurementRemoveCommand.ts
│   │   ├── handleBodyPartMeasurementsImportCommand.ts
│   │   ├── handleBodyPartRenameCommand.ts
│   │   ├── handleBodyWeightMeasureCommand.ts
│   │   ├── handleBodyWeightMeasurementCorrectCommand.ts
│   │   ├── handleBodyWeightMeasurementRemoveCommand.ts
│   │   ├── handleBodyWeightMeasurementsImportCommand.ts
│   │   ├── handleBodyWeightReferenceSetCommand.ts
│   │   ├── handleDailyStepsGoalSetCommand.ts
│   │   ├── handleDailyStepsImportCommand.ts
│   │   ├── handleDailyStepsRecordCommand.ts
│   │   ├── handleDailyStepsRemoveCommand.ts
│   ├── commands
│   │   ├── BODY_PART_DEFINE_COMMAND.ts
│   │   ├── BODY_PART_DELETE_COMMAND.ts
│   │   ├── BODY_PART_DESCRIPTION_SET_COMMAND.ts
│   │   ├── BODY_PART_MEASURE_COMMAND.ts
│   │   ├── BODY_PART_MEASUREMENT_CORRECT_COMMAND.ts
│   │   ├── BODY_PART_MEASUREMENT_REMOVE_COMMAND.ts
│   │   ├── BODY_PART_MEASUREMENTS_IMPORT_COMMAND.ts
│   │   ├── BODY_PART_RENAME_COMMAND.ts
│   │   ├── BODY_WEIGHT_MEASURE_COMMAND.ts
│   │   ├── BODY_WEIGHT_MEASUREMENT_CORRECT_COMMAND.ts
│   │   ├── BODY_WEIGHT_MEASUREMENT_REMOVE_COMMAND.ts
│   │   ├── BODY_WEIGHT_MEASUREMENTS_IMPORT_COMMAND.ts
│   │   ├── BODY_WEIGHT_REFERENCE_SET_COMMAND.ts
│   │   ├── DAILY_STEPS_GOAL_SET_COMMAND.ts
│   │   ├── DAILY_STEPS_IMPORT_COMMAND.ts
│   │   ├── DAILY_STEPS_RECORD_COMMAND.ts
│   │   ├── DAILY_STEPS_REMOVE_COMMAND.ts
│   ├── events
│   │   ├── BODY_PART_DEFINED_EVENT.ts
│   │   ├── BODY_PART_DELETED_EVENT.ts
│   │   ├── BODY_PART_DESCRIPTION_SET_EVENT.ts
│   │   ├── BODY_PART_MEASURED_EVENT.ts
│   │   ├── BODY_PART_MEASUREMENT_CORRECTED_EVENT.ts
│   │   ├── BODY_PART_MEASUREMENT_REMOVED_EVENT.ts
│   │   ├── BODY_PART_RENAMED_EVENT.ts
│   │   ├── BODY_WEIGHT_MEASURED_EVENT.ts
│   │   ├── BODY_WEIGHT_MEASUREMENT_CORRECTED_EVENT.ts
│   │   ├── BODY_WEIGHT_MEASUREMENT_REMOVED_EVENT.ts
│   │   ├── BODY_WEIGHT_REFERENCE_SET_EVENT.ts
│   │   ├── DAILY_STEPS_GOAL_SET_EVENT.ts
│   │   ├── DAILY_STEPS_RECORDED_EVENT.ts
│   │   ├── DAILY_STEPS_REMOVED_EVENT.ts
│   ├── invariants
│   │   ├── body-part-belongs-to-user.ts
│   │   ├── body-part-description-has-changed.ts
│   │   ├── body-part-exists.ts
│   │   ├── body-part-is-defined.ts
│   │   ├── body-part-measured-on-is-not-in-future.ts
│   │   ├── body-part-measurement-belongs-to-user.ts
│   │   ├── body-part-measurement-exists.ts
│   │   ├── body-part-measurement-has-changed.ts
│   │   ├── body-part-name-has-changed.ts
│   │   ├── body-part-name-is-unique.ts
│   │   ├── body-weight-measured-on-is-not-in-future.ts
│   │   ├── body-weight-measurement-belongs-to-user.ts
│   │   ├── body-weight-measurement-exists.ts
│   │   ├── body-weight-measurement-has-changed.ts
│   │   ├── body-weight-reference-has-changed.ts
│   │   ├── daily-steps-day-is-not-in-future.ts
│   │   ├── daily-steps-exists.ts
│   │   ├── daily-steps-goal-has-changed.ts
│   ├── open-host-queries
│   ├── ports
│   │   └── steps-provider.port.ts
│   ├── queries
│   │   ├── get-body-part-by-name.ts
│   │   ├── get-body-part-measurement.ts
│   │   ├── get-body-part-name-count.ts
│   │   ├── get-body-part.ts
│   │   ├── get-body-weight-measurement.ts
│   │   ├── get-daily-steps-goal.ts
│   │   ├── get-daily-steps.ts
│   │   ├── list-body-part-measurement-export-rows.ts
│   │   ├── list-body-part-names.ts
│   │   ├── list-body-parts.ts
│   │   ├── list-body-weight-measurements-for-month.ts
│   │   ├── list-body-weight-measurements-for-stats.ts
│   │   ├── list-body-weight-measurements.ts
│   │   ├── list-body-weight-months.ts
│   │   ├── list-daily-steps-for-month.ts
│   │   ├── list-daily-steps-months.ts
│   │   └── list-daily-steps.ts
│   ├── services
│   │   ├── body-part-list-actions.ts
│   │   ├── body-part-measurement-export-file-csv.ts
│   │   ├── body-part-measurement-import-file-csv.ts
│   │   ├── body-part-measurement-import-template-file-csv.ts
│   │   ├── body-weight-average.ts
│   │   ├── body-weight-chart.ts
│   │   ├── body-weight-list-actions.ts
│   │   ├── body-weight-measurement-export-file-csv.ts
│   │   ├── body-weight-measurement-import-file-csv.ts
│   │   ├── body-weight-stats-calculator.ts
│   │   ├── daily-steps-average.ts
│   │   ├── daily-steps-below-goal.ts
│   │   ├── daily-steps-chart.ts
│   │   ├── daily-steps-export-file-csv.ts
│   │   ├── daily-steps-import-file-csv.ts
│   │   ├── daily-steps-list-actions.ts
│   │   ├── daily-steps-stats-calculator.ts
│   │   └── steps-provider-manual.strategy.ts
│   └── value-objects
│       ├── body-part-circumference.ts
│       ├── body-part-description.ts
│       ├── body-part-description.validation.ts
│       ├── body-part-id.ts
│       ├── body-part-measured-on.ts
│       ├── body-part-measurement-id.ts
│       ├── body-part-measurement-import.ts
│       ├── body-part-measurement-stream.ts
│       ├── body-part-measurement.ts
│       ├── body-part-name.ts
│       ├── body-part-name.validation.ts
│       ├── body-part-stream.ts
│       ├── body-part-summary.ts
│       ├── body-part.ts
│       ├── body-weight-chart-granularity-options.ts
│       ├── body-weight-chart-granularity.ts
│       ├── body-weight-chart-point.ts
│       ├── body-weight-goal-options.ts
│       ├── body-weight-goal.ts
│       ├── body-weight-history-month.ts
│       ├── body-weight-history-month.validation.ts
│       ├── body-weight-measured-on.ts
│       ├── body-weight-measurement-id.ts
│       ├── body-weight-measurement-import.ts
│       ├── body-weight-measurement-stream.ts
│       ├── body-weight-measurement.ts
│       ├── body-weight-month-summary.ts
│       ├── body-weight-reference-stream.ts
│       ├── body-weight-rolling-window.ts
│       ├── body-weight-stats.ts
│       ├── body-weight.ts
│       ├── daily-steps-chart-granularity-options.ts
│       ├── daily-steps-chart-granularity.ts
│       ├── daily-steps-chart-point.ts
│       ├── daily-steps-day.ts
│       ├── daily-steps-entry.ts
│       ├── daily-steps-goal-stream.ts
│       ├── daily-steps-goal.ts
│       ├── daily-steps-history-month.ts
│       ├── daily-steps-history-month.validation.ts
│       ├── daily-steps-import.ts
│       ├── daily-steps-month-summary.ts
│       ├── daily-steps-stats.ts
│       ├── daily-steps-stream.ts
│       ├── daily-steps.ts
│       ├── steps-count.ts
│       ├── steps-count.validation.ts
│       ├── steps-source-options.ts
│       └── steps-source.ts
├── notifications
│   ├── events
│   │   ├── WEEKLY_SUMMARY_SENT_EVENT.ts
│   │   └── WEEKLY_SUMMARY_SKIPPED_EVENT.ts
│   ├── invariants
│   │   └── weekly-summary-schedule.ts
│   ├── job-handlers
│   │   └── weekly-summary-compose-job.handler.ts
│   ├── jobs
│   │   └── WEEKLY_SUMMARY_COMPOSE_JOB.ts
│   ├── policies
│   │   └── weekly-summary-scheduler.ts
│   ├── queries
│   │   ├── get-weekly-summary-status.ts
│   ├── services
│   │   ├── weekly-summary-body-weight.ts
│   │   ├── weekly-summary-locales.ts
│   │   ├── weekly-summary-notification.ts
│   │   ├── weekly-summary-range.ts
│   │   └── weekly-summary-totals.ts
│   └── value-objects
│       ├── weekly-summary-status.ts
│       └── weekly-summary-stream.ts
├── plans
│   ├── aggregates
│   │   └── plan.ts
│   ├── command-handlers
│   │   ├── handlePlanArchiveCommand.ts
│   │   ├── handlePlanCreateCommand.ts
│   │   ├── handlePlanDescriptionSetCommand.ts
│   │   ├── handlePlanEditingEnableCommand.ts
│   │   ├── handlePlanFinalizeCommand.ts
│   │   ├── handlePlanRemoveCommand.ts
│   │   ├── handlePlanRenameCommand.ts
│   │   ├── handlePlanRestoreCommand.ts
│   │   ├── handlePlanSectionCooldownSetCommand.ts
│   │   ├── handlePlanSectionCreateCommand.ts
│   │   ├── handlePlanSectionExerciseInstructionAddCommand.ts
│   │   ├── handlePlanSectionExerciseInstructionMoveCommand.ts
│   │   ├── handlePlanSectionExerciseInstructionRemoveCommand.ts
│   │   ├── handlePlanSectionExerciseInstructionUpdateCommand.ts
│   │   ├── handlePlanSectionMovementAddCommand.ts
│   │   ├── handlePlanSectionMovementExerciseInstructionAddCommand.ts
│   │   ├── handlePlanSectionMovementExerciseInstructionMoveCommand.ts
│   │   ├── handlePlanSectionMovementMoveCommand.ts
│   │   ├── handlePlanSectionMovementRemoveCommand.ts
│   │   ├── handlePlanSectionMovementRenameCommand.ts
│   │   ├── handlePlanSectionRemoveCommand.ts
│   │   ├── handlePlanSectionRenameCommand.ts
│   │   ├── handlePlanSectionWarmupSetCommand.ts
│   ├── commands
│   │   ├── PLAN_ARCHIVE_COMMAND.ts
│   │   ├── PLAN_CREATE_COMMAND.ts
│   │   ├── PLAN_DESCRIPTION_SET_COMMAND.ts
│   │   ├── PLAN_EDITING_ENABLE_COMMAND.ts
│   │   ├── PLAN_FINALIZE_COMMAND.ts
│   │   ├── PLAN_REMOVE_COMMAND.ts
│   │   ├── PLAN_RENAME_COMMAND.ts
│   │   ├── PLAN_RESTORE_COMMAND.ts
│   │   ├── PLAN_SECTION_COOLDOWN_SET_COMMAND.ts
│   │   ├── PLAN_SECTION_CREATE_COMMAND.ts
│   │   ├── PLAN_SECTION_EXERCISE_INSTRUCTION_ADD_COMMAND.ts
│   │   ├── PLAN_SECTION_EXERCISE_INSTRUCTION_MOVE_COMMAND.ts
│   │   ├── PLAN_SECTION_EXERCISE_INSTRUCTION_REMOVE_COMMAND.ts
│   │   ├── PLAN_SECTION_EXERCISE_INSTRUCTION_UPDATE_COMMAND.ts
│   │   ├── PLAN_SECTION_MOVEMENT_ADD_COMMAND.ts
│   │   ├── PLAN_SECTION_MOVEMENT_EXERCISE_INSTRUCTION_ADD_COMMAND.ts
│   │   ├── PLAN_SECTION_MOVEMENT_EXERCISE_INSTRUCTION_MOVE_COMMAND.ts
│   │   ├── PLAN_SECTION_MOVEMENT_MOVE_COMMAND.ts
│   │   ├── PLAN_SECTION_MOVEMENT_REMOVE_COMMAND.ts
│   │   ├── PLAN_SECTION_MOVEMENT_RENAME_COMMAND.ts
│   │   ├── PLAN_SECTION_REMOVE_COMMAND.ts
│   │   ├── PLAN_SECTION_RENAME_COMMAND.ts
│   │   └── PLAN_SECTION_WARMUP_SET_COMMAND.ts
│   ├── entities
│   │   ├── movement.ts
│   │   └── plan-section.ts
│   ├── events
│   │   ├── PLAN_ARCHIVED_EVENT.ts
│   │   ├── PLAN_CREATED_EVENT.ts
│   │   ├── PLAN_DESCRIPTION_SET_EVENT.ts
│   │   ├── PLAN_EDITING_ENABLED_EVENT.ts
│   │   ├── PLAN_FINALIZED_EVENT.ts
│   │   ├── PLAN_REMOVED_EVENT.ts
│   │   ├── PLAN_RENAMED_EVENT.ts
│   │   ├── PLAN_RESTORED_EVENT.ts
│   │   ├── PLAN_SECTION_COOLDOWN_SET_EVENT.ts
│   │   ├── PLAN_SECTION_CREATED_EVENT.ts
│   │   ├── PLAN_SECTION_EXERCISE_INSTRUCTION_ADDED_EVENT.ts
│   │   ├── PLAN_SECTION_EXERCISE_INSTRUCTION_EXERCISE_CHANGED_EVENT.ts
│   │   ├── PLAN_SECTION_EXERCISE_INSTRUCTION_MOVED_EVENT.ts
│   │   ├── PLAN_SECTION_EXERCISE_INSTRUCTION_REMOVED_EVENT.ts
│   │   ├── PLAN_SECTION_EXERCISE_INSTRUCTION_UPDATED_EVENT.ts
│   │   ├── PLAN_SECTION_MOVEMENT_ADDED_EVENT.ts
│   │   ├── PLAN_SECTION_MOVEMENT_EXERCISE_INSTRUCTION_MOVED_EVENT.ts
│   │   ├── PLAN_SECTION_MOVEMENT_MOVED_EVENT.ts
│   │   ├── PLAN_SECTION_MOVEMENT_REMOVED_EVENT.ts
│   │   ├── PLAN_SECTION_MOVEMENT_RENAMED_EVENT.ts
│   │   ├── PLAN_SECTION_REMOVED_EVENT.ts
│   │   ├── PLAN_SECTION_RENAMED_EVENT.ts
│   │   └── PLAN_SECTION_WARMUP_SET_EVENT.ts
│   ├── invariants
│   │   ├── movement-exercise-instruction-limit.ts
│   │   ├── movement-exercise-is-unique.ts
│   │   ├── movement-has-other-exercise-instructions.ts
│   │   ├── movement-name-has-changed.ts
│   │   ├── movement-name-is-unique-for-plan-section.ts
│   │   ├── plan-belongs-to-user.ts
│   │   ├── plan-description-has-changed.ts
│   │   ├── plan-exists.ts
│   │   ├── plan-has-no-empty-sections.ts
│   │   ├── plan-has-sections.ts
│   │   ├── plan-is-archivable.ts
│   │   ├── plan-is-editable.ts
│   │   ├── plan-is-finalized.ts
│   │   ├── plan-is-removable.ts
│   │   ├── plan-is-restorable.ts
│   │   ├── plan-limit-for-owner.ts
│   │   ├── plan-name-has-changed.ts
│   │   ├── plan-name-is-unique-for-owner.ts
│   │   ├── plan-section-cooldown-has-changed.ts
│   │   ├── plan-section-exercise-exists.ts
│   │   ├── plan-section-exercise-instruction-exists.ts
│   │   ├── plan-section-exercise-instruction-has-changed.ts
│   │   ├── plan-section-exercise-instruction-limit.ts
│   │   ├── plan-section-exercise-instruction-position-has-changed.ts
│   │   ├── plan-section-exercise-instruction-position-in-range.ts
│   │   ├── plan-section-exercise-instruction-progression-is-applicable-for-reps.ts
│   │   ├── plan-section-exercise-instruction-progression-is-applicable.ts
│   │   ├── plan-section-exercise-instruction-rir-is-applicable-for-reps.ts
│   │   ├── plan-section-exists.ts
│   │   ├── plan-section-limit-for-plan.ts
│   │   ├── plan-section-movement-exists.ts
│   │   ├── plan-section-movement-limit.ts
│   │   ├── plan-section-movement-position-has-changed.ts
│   │   ├── plan-section-movement-position-in-range.ts
│   │   ├── plan-section-name-has-changed.ts
│   │   ├── plan-section-name-is-unique-for-plan.ts
│   │   └── plan-section-warmup-has-changed.ts
│   ├── open-host-queries
│   ├── ports
│   │   └── plan-repository.ts
│   ├── queries
│   │   ├── get-finalized-plan-for-owner.ts
│   │   ├── get-finalized-plan.ts
│   │   ├── get-plan-editable-for-owner-count.ts
│   │   ├── get-plan-history.ts
│   │   ├── get-plan-name-for-owner-count.ts
│   │   ├── get-plan.ts
│   │   ├── list-exercise-catalog.ts
│   │   └── list-plans.ts
│   ├── services
│   │   ├── plan-category-coverage.ts
│   │   ├── plan-get-actions.ts
│   │   ├── plan-get-exercise-instruction-actions.ts
│   │   ├── plan-get-movement-actions.ts
│   │   ├── plan-get-section-actions.ts
│   │   ├── plan-get-view.ts
│   │   ├── plan-history.ts
│   │   └── plan-list-actions.ts
│   └── value-objects
│       ├── exercise-instruction-id.ts
│       ├── exercise-instruction-position.ts
│       ├── exercise-instruction.ts
│       ├── exercise-with-progression-methods.ts
│       ├── movement-exercise-instruction-limit.ts
│       ├── movement-id.ts
│       ├── movement-name.ts
│       ├── movement-name.validation.ts
│       ├── movement-position.ts
│       ├── movement.ts
│       ├── plan-category-coverage.ts
│       ├── plan-description.ts
│       ├── plan-description.validation.ts
│       ├── plan-history-entry.ts
│       ├── plan-history-page-limit.ts
│       ├── plan-id.ts
│       ├── plan-name.ts
│       ├── plan-name.validation.ts
│       ├── plan-section-cooldown.ts
│       ├── plan-section-cooldown.validation.ts
│       ├── plan-section-exercise-instruction-limit.ts
│       ├── plan-section-id.ts
│       ├── plan-section-limit-for-plan.ts
│       ├── plan-section-movement-limit.ts
│       ├── plan-section-name.ts
│       ├── plan-section-name.validation.ts
│       ├── plan-section-warmup.ts
│       ├── plan-section-warmup.validation.ts
│       ├── plan-section.ts
│       ├── plan-snapshot.ts
│       ├── plan-status.ts
│       ├── plan-summary.ts
│       ├── progression-method-applicability.ts
│       ├── progression-method-options.ts
│       ├── progression-method.ts
│       ├── reps-range.ts
│       ├── reps-scheme-options.ts
│       ├── reps-scheme.ts
│       ├── rir-target.ts
│       └── sets.ts
├── preferences
│   ├── open-host-queries
│   │   └── weekly-summary.ts
│   └── value-objects
│       ├── preference-definitions.ts
│       ├── profile-avatar.ts
│       ├── weekly-summary-options.ts
│       ├── weekly-summary.ts
│       └── weekly-summary.validation.ts
├── statistics
│   ├── ports
│   │   └── one-rep-estimator.port.ts
│   ├── services
│   │   ├── exercise-performance-calculator.ts
│   │   ├── exercise-performance-metrics-bodyweight.strategy.ts
│   │   ├── exercise-performance-metrics-factory.strategy.ts
│   │   ├── exercise-performance-metrics-weighted.strategy.ts
│   │   ├── exercise-performance-metrics.strategy.ts
│   │   ├── one-rep-estimator-brzycki.adapter.ts
│   │   └── one-rep-estimator-epley.adapter.ts
│   └── value-objects
│       ├── exercise-performance-statistics.ts
│       ├── exercise-records.ts
│       ├── exercise-statistics.ts
│       └── one-rep-max-estimate.ts
├── supported-languages.ts
└── workouts
    ├── aggregates
    │   └── workout.ts
    ├── command-handlers
    │   ├── handleWorkoutCompleteCommand.ts
    │   ├── handleWorkoutCreateCommand.ts
    │   ├── handleWorkoutDiscardCommand.ts
    │   ├── handleWorkoutExerciseAddCommand.ts
    │   ├── handleWorkoutExerciseMoveCommand.ts
    │   ├── handleWorkoutExerciseRemoveCommand.ts
    │   ├── handleWorkoutExerciseSetTargetCommand.ts
    │   ├── handleWorkoutNoteSetCommand.ts
    │   ├── handleWorkoutRescheduleCommand.ts
    │   ├── handleWorkoutSetCorrectCommand.ts
    │   ├── handleWorkoutSetLogCommand.ts
    │   ├── handleWorkoutSetRemoveCommand.ts
    │   ├── handleWorkoutStartCommand.ts
    ├── commands
    │   ├── WORKOUT_COMPLETE_COMMAND.ts
    │   ├── WORKOUT_CREATE_COMMAND.ts
    │   ├── WORKOUT_DISCARD_COMMAND.ts
    │   ├── WORKOUT_EXERCISE_ADD_COMMAND.ts
    │   ├── WORKOUT_EXERCISE_MOVE_COMMAND.ts
    │   ├── WORKOUT_EXERCISE_REMOVE_COMMAND.ts
    │   ├── WORKOUT_EXERCISE_SET_TARGET_COMMAND.ts
    │   ├── WORKOUT_NOTE_SET_COMMAND.ts
    │   ├── WORKOUT_RESCHEDULE_COMMAND.ts
    │   ├── WORKOUT_SET_CORRECT_COMMAND.ts
    │   ├── WORKOUT_SET_LOG_COMMAND.ts
    │   ├── WORKOUT_SET_REMOVE_COMMAND.ts
    │   └── WORKOUT_START_COMMAND.ts
    ├── entities
    │   └── workout-exercise.ts
    ├── events
    │   ├── WORKOUT_COMPLETED_EVENT.ts
    │   ├── WORKOUT_CREATED_EVENT.ts
    │   ├── WORKOUT_DISCARDED_EVENT.ts
    │   ├── WORKOUT_EXERCISE_ADDED_EVENT.ts
    │   ├── WORKOUT_EXERCISE_MOVED_EVENT.ts
    │   ├── WORKOUT_EXERCISE_REMOVED_EVENT.ts
    │   ├── WORKOUT_EXERCISE_TARGET_SET_EVENT.ts
    │   ├── WORKOUT_NOTE_SET_EVENT.ts
    │   ├── WORKOUT_RESCHEDULED_EVENT.ts
    │   ├── WORKOUT_SET_CORRECTED_EVENT.ts
    │   ├── WORKOUT_SET_LOGGED_EVENT.ts
    │   ├── WORKOUT_SET_REMOVED_EVENT.ts
    │   └── WORKOUT_STARTED_EVENT.ts
    ├── invariants
    │   ├── workout-belongs-to-user.ts
    │   ├── workout-catalog-exercise-exists.ts
    │   ├── workout-draft-limit-for-owner.ts
    │   ├── workout-exercise-exists.ts
    │   ├── workout-exercise-has-no-logged-sets.ts
    │   ├── workout-exercise-limit.ts
    │   ├── workout-exercise-load-is-applicable.ts
    │   ├── workout-exercise-position-has-changed.ts
    │   ├── workout-exercise-position-in-range.ts
    │   ├── workout-exercise-progression-is-applicable-for-reps.ts
    │   ├── workout-exercise-progression-is-applicable.ts
    │   ├── workout-exercise-rir-is-applicable-for-reps.ts
    │   ├── workout-exercise-target-has-changed.ts
    │   ├── workout-exercises-have-targets.ts
    │   ├── workout-exists.ts
    │   ├── workout-has-exercises.ts
    │   ├── workout-has-logged-sets.ts
    │   ├── workout-in-progress-limit-for-owner.ts
    │   ├── workout-is-correctable.ts
    │   ├── workout-is-draft.ts
    │   ├── workout-is-editable.ts
    │   ├── workout-is-in-progress.ts
    │   ├── workout-logged-set-exists.ts
    │   ├── workout-note-has-changed.ts
    │   ├── workout-plan-ready.ts
    │   ├── workout-plan-section-ready.ts
    │   ├── workout-retains-logged-sets.ts
    │   ├── workout-scheduled-for-has-changed.ts
    │   └── workout-scheduled-for-is-within-horizon.ts
    ├── open-host-queries
    ├── ports
    │   └── workout-repository.ts
    ├── queries
    │   ├── get-exercise-previous-performance.ts
    │   ├── get-workout-dashboard.ts
    │   ├── get-workout-for-owner-count.ts
    │   ├── get-workout-status-for-owner-count.ts
    │   ├── get-workout.ts
    │   ├── list-exercise-performances.ts
    │   ├── list-exercise-recent-performances.ts
    │   ├── list-week-completed-workouts.ts
    │   ├── list-workout-export-rows.ts
    │   └── list-workouts.ts
    ├── services
    │   ├── exercise-performance-lowest-rir.ts
    │   ├── exercise-performance-weakest-set.ts
    │   ├── exercise-prescription-missed.ts
    │   ├── exercise-signal-window.ts
    │   ├── exercise-target-diff-calculator.ts
    │   ├── load-step-factory.strategy.ts
    │   ├── load-step-increment.strategy.ts
    │   ├── load-step-locked.strategy.ts
    │   ├── load-step-rack.strategy.ts
    │   ├── load-step.strategy.ts
    │   ├── logged-sets-volume.ts
    │   ├── progression-method-advisor.strategy.ts
    │   ├── progression-method-double-progression.strategy.ts
    │   ├── progression-method-factory.strategy.ts
    │   ├── progression-method-linear-progression.strategy.ts
    │   ├── progression-method-none.strategy.ts
    │   ├── progression-method-rep-progression.strategy.ts
    │   ├── progression-method.strategy.ts
    │   ├── progression-signal-reps-below-target.strategy.ts
    │   ├── progression-signal-rir-below-target.strategy.ts
    │   ├── progression-signal-sets-below-target.strategy.ts
    │   ├── progression-signal-skip.strategy.ts
    │   ├── progression-signal-stall.strategy.ts
    │   ├── progression-signal.strategy.ts
    │   ├── rir-below-target.ts
    │   ├── workout-export-file-csv.ts
    │   ├── workout-get-actions.ts
    │   ├── workout-get-exercise-actions.ts
    │   ├── workout-get-logged-set-actions.ts
    │   ├── workout-get-view.ts
    │   ├── workout-list-actions.ts
    │   └── workout-progress.ts
    └── value-objects
        ├── dumbbell-rack.ts
        ├── exercise-prescription.ts
        ├── exercise-signal-break.ts
        ├── exercise-signal-window.ts
        ├── exercise-target-diff.ts
        ├── exercise-target-progression.ts
        ├── exercise-target.ts
        ├── load.ts
        ├── logged-set-id.ts
        ├── logged-set.ts
        ├── progression-signal-options.ts
        ├── reps.ts
        ├── rir.ts
        ├── set-number.ts
        ├── workout-draft-limit-for-owner.ts
        ├── workout-exercise-description.ts
        ├── workout-exercise-id.ts
        ├── workout-exercise-laterality.ts
        ├── workout-exercise-limit.ts
        ├── workout-exercise-name.ts
        ├── workout-exercise-position.ts
        ├── workout-exercise-resistance.ts
        ├── workout-exercise-sides.ts
        ├── workout-exercise.ts
        ├── workout-id.ts
        ├── workout-in-progress-limit-for-owner.ts
        ├── workout-list-cursor.ts
        ├── workout-list-filter-options.ts
        ├── workout-list-filter.ts
        ├── workout-list-page-limit.ts
        ├── workout-movement-name.ts
        ├── workout-note.ts
        ├── workout-note.validation.ts
        ├── workout-plan-name.ts
        ├── workout-plan-section-cooldown.ts
        ├── workout-plan-section-name.ts
        ├── workout-plan-section-warmup.ts
        ├── workout-scheduled-for-horizon.ts
        ├── workout-scheduled-for.ts
        ├── workout-snapshot.ts
        ├── workout-status.ts
        └── workout-summary.ts
```

## App:

```
app/
├── http
│   ├── dashboard
│   │   ├── dashboard-get.ts
│   ├── error-handler.ts
│   ├── exercises
│   │   ├── exercise-add.ts
│   │   ├── exercise-assign-category.ts
│   │   ├── exercise-category-add.ts
│   │   ├── exercise-category-delete.ts
│   │   ├── exercise-category-list.ts
│   │   ├── exercise-category-rename.ts
│   │   ├── exercise-category-role-set.ts
│   │   ├── exercise-delete.ts
│   │   ├── exercise-get.ts
│   │   ├── exercise-image-change.ts
│   │   ├── exercise-image-get.ts
│   │   ├── exercise-list.ts
│   │   ├── exercise-load-step-set.ts
│   │   ├── exercise-unassign-category.ts
│   │   ├── exercise-update.ts
│   ├── measurements
│   │   ├── body-part-define.ts
│   │   ├── body-part-delete.ts
│   │   ├── body-part-description-set.ts
│   │   ├── body-part-list.ts
│   │   ├── body-part-measure.ts
│   │   ├── body-part-measurement-correct.ts
│   │   ├── body-part-measurement-export.ts
│   │   ├── body-part-measurement-import-template.ts
│   │   ├── body-part-measurement-import.ts
│   │   ├── body-part-measurement-remove.ts
│   │   ├── body-part-rename.ts
│   │   ├── body-weight-chart-get.ts
│   │   ├── body-weight-measure.ts
│   │   ├── body-weight-measurement-correct.ts
│   │   ├── body-weight-measurement-export.ts
│   │   ├── body-weight-measurement-import.ts
│   │   ├── body-weight-measurement-list.ts
│   │   ├── body-weight-measurement-remove.ts
│   │   ├── body-weight-reference-set.ts
│   │   ├── daily-steps-chart-get.ts
│   │   ├── daily-steps-export.ts
│   │   ├── daily-steps-goal-set.ts
│   │   ├── daily-steps-import.ts
│   │   ├── daily-steps-list.ts
│   │   ├── daily-steps-record.ts
│   │   ├── daily-steps-remove.ts
│   ├── plans
│   │   ├── plan-archive.ts
│   │   ├── plan-create.ts
│   │   ├── plan-description-set.ts
│   │   ├── plan-editing-enable.ts
│   │   ├── plan-exercise-catalog.ts
│   │   ├── plan-finalize.ts
│   │   ├── plan-get.ts
│   │   ├── plan-history-get.ts
│   │   ├── plan-list.ts
│   │   ├── plan-remove.ts
│   │   ├── plan-rename.ts
│   │   ├── plan-restore.ts
│   │   ├── plan-section-cooldown-set.ts
│   │   ├── plan-section-create.ts
│   │   ├── plan-section-exercise-instruction-add.ts
│   │   ├── plan-section-exercise-instruction-move.ts
│   │   ├── plan-section-exercise-instruction-remove.ts
│   │   ├── plan-section-exercise-instruction-update.ts
│   │   ├── plan-section-movement-add.ts
│   │   ├── plan-section-movement-exercise-instruction-add.ts
│   │   ├── plan-section-movement-exercise-instruction-move.ts
│   │   ├── plan-section-movement-move.ts
│   │   ├── plan-section-movement-remove.ts
│   │   ├── plan-section-movement-rename.ts
│   │   ├── plan-section-remove.ts
│   │   ├── plan-section-rename.ts
│   │   └── plan-section-warmup-set.ts
│   ├── statistics
│   │   ├── exercise-performances-get.ts
│   └── workouts
│       ├── workout-complete.ts
│       ├── workout-create.ts
│       ├── workout-discard.ts
│       ├── workout-exercise-add.ts
│       ├── workout-exercise-move.ts
│       ├── workout-exercise-remove.ts
│       ├── workout-exercise-set-target.ts
│       ├── workout-export.ts
│       ├── workout-get.ts
│       ├── workout-list.ts
│       ├── workout-note-set.ts
│       ├── workout-reschedule.ts
│       ├── workout-set-correct.ts
│       ├── workout-set-log.ts
│       ├── workout-set-remove.ts
│       └── workout-start.ts
└── services
    ├── body-part-description-form.ts
    ├── body-part-name-form.ts
    ├── body-weight-chart-form.ts
    ├── body-weight-measurement-filters-form.ts
    ├── daily-steps-chart-form.ts
    ├── daily-steps-filters-form.ts
    ├── exercise-add-form.ts
    ├── exercise-catalog-filters-form.ts
    ├── exercise-category-add-form.ts
    ├── plan-create-form.ts
    ├── plan-description-form.ts
    ├── plan-section-cooldown-form.ts
    ├── plan-section-create-form.ts
    ├── plan-section-exercise-instruction-add-form.ts
    ├── plan-section-movement-form.ts
    ├── plan-section-warmup-form.ts
    ├── workout-exercise-add-form.ts
    ├── workout-history-filters-form.ts
    ├── workout-note-form.ts
    └── workout-target-form.ts
```

## Infra:

```
infra/
├── adapters
│   ├── auth
│   │   ├── user-contact.adapter.ts
│   │   └── user-directory.adapter.ts
│   ├── exercises
│   │   ├── get-exercise-category-name-count.adapter.ts
│   │   ├── get-exercise-category.adapter.ts
│   │   ├── get-exercise-name-count.adapter.ts
│   │   ├── get-exercise-usage-count.adapter.ts
│   │   ├── get-exercise-with-categories.adapter.ts
│   │   ├── get-exercise.adapter.ts
│   │   ├── list-categories-assigned-to-exercise.adapter.ts
│   │   ├── list-exercise-categories.adapter.ts
│   │   ├── list-exercises-for-catalog.adapter.ts
│   │   └── list-exercises-with-categories.adapter.ts
│   ├── measurements
│   │   ├── get-body-part-by-name.adapter.ts
│   │   ├── get-body-part-measurement.adapter.ts
│   │   ├── get-body-part-name-count.adapter.ts
│   │   ├── get-body-part.adapter.ts
│   │   ├── get-body-weight-measurement.adapter.ts
│   │   ├── get-daily-steps-goal.adapter.ts
│   │   ├── get-daily-steps.adapter.ts
│   │   ├── list-body-part-measurement-export-rows.adapter.ts
│   │   ├── list-body-part-names.adapter.ts
│   │   ├── list-body-parts.adapter.ts
│   │   ├── list-body-weight-measurements-for-month.adapter.ts
│   │   ├── list-body-weight-measurements-for-stats.adapter.ts
│   │   ├── list-body-weight-measurements.adapter.ts
│   │   ├── list-body-weight-months.adapter.ts
│   │   ├── list-daily-steps-for-month.adapter.ts
│   │   ├── list-daily-steps-months.adapter.ts
│   │   └── list-daily-steps.adapter.ts
│   ├── notifications
│   │   ├── get-weekly-summary-status.adapter.ts
│   ├── plans
│   │   ├── get-finalized-plan-for-owner.adapter.ts
│   │   ├── get-finalized-plan.adapter.ts
│   │   ├── get-plan-editable-for-owner-count.adapter.ts
│   │   ├── get-plan-history.adapter.ts
│   │   ├── get-plan-name-for-owner-count.adapter.ts
│   │   ├── get-plan.adapter.ts
│   │   ├── list-exercise-catalog.adapter.ts
│   │   └── list-plans.adapter.ts
│   ├── preferences
│   │   ├── preference-reader.adapter.ts
│   │   ├── preference-writer.adapter.ts
│   │   ├── user-language-ohq.adapter.ts
│   │   └── user-language-query.adapter.ts
│   ├── system
│   │   ├── atomic-file-writer.adapter.ts
│   │   ├── certificate-inspector.adapter.ts
│   │   ├── clock.adapter.ts
│   │   ├── csv-parser.adapter.ts
│   │   ├── csv-stringifier.adapter.ts
│   │   ├── disk-space-checker.adapter.ts
│   │   ├── file-cleaner.adapter.ts
│   │   ├── file-inspection.adapter.ts
│   │   ├── file-reader-json.adapter.ts
│   │   ├── file-reader-raw.adapter.ts
│   │   ├── file-renamer.adapter.ts
│   │   ├── file-writer.adapter.ts
│   │   ├── hash-file.adapter.ts
│   │   ├── id-provider.adapter.ts
│   │   ├── image-info.adapter.ts
│   │   ├── image-processor.adapter.ts
│   │   ├── logger.adapter.ts
│   │   ├── mailer.adapter.ts
│   │   ├── nonce-provider.adapter.ts
│   │   ├── remote-file-storage.adapter.ts
│   │   ├── sleeper.adapter.ts
│   │   ├── temporary-file.adapter.ts
│   │   ├── timekeeper.adapter.ts
│   │   ├── timeout-runner.adapter.ts
│   │   └── tmp
│   │       └── c027e3cd-28d8-4bb6-a3a1-b6f3ca9da563.webp
│   └── workouts
│       ├── get-exercise-previous-performance.adapter.ts
│       ├── get-workout-dashboard.adapter.ts
│       ├── get-workout-for-owner-count.adapter.ts
│       ├── get-workout-status-for-owner-count.adapter.ts
│       ├── get-workout.adapter.ts
│       ├── list-exercise-performances.adapter.ts
│       ├── list-exercise-recent-performances.adapter.ts
│       ├── list-week-completed-workouts.adapter.ts
│       ├── list-workout-export-rows.adapter.ts
│       └── list-workouts.adapter.ts
├── bootstrap.ts
├── config.ts
├── db.ts
├── e2e
│   ├── auth.setup.ts
│   ├── body-parts.mutation.spec.ts
│   ├── body-parts.spec.ts
│   ├── body-weight.mutation.spec.ts
│   ├── body-weight.spec.ts
│   ├── catalog.mutation.spec.ts
│   ├── catalog.spec.ts
│   ├── daily-steps.mutation.spec.ts
│   ├── daily-steps.spec.ts
│   ├── dashboard.spec.ts
│   ├── errors.spec.ts
│   ├── exercise.spec.ts
│   ├── home.spec.ts
│   ├── layout.mobile.spec.ts
│   ├── navigation.spec.ts
│   ├── not-found.spec.ts
│   ├── password-recovery.spec.ts
│   ├── plan.spec.ts
│   ├── plans.mutation.spec.ts
│   ├── plans.spec.ts
│   ├── playwright.config.ts
│   ├── profile.mutation.spec.ts
│   ├── profile.spec.ts
│   ├── registration.mutation.spec.ts
│   ├── shortcuts.spec.ts
│   ├── test.ts
│   ├── time-zone.spec.ts
│   ├── workout.spec.ts
│   ├── workouts.mobile.mutation.spec.ts
│   ├── workouts.mutation.spec.ts
│   └── workouts.spec.ts
├── emails
│   ├── components
│   │   ├── button.tsx
│   │   ├── eyebrow.tsx
│   │   ├── heading.tsx
│   │   ├── link.tsx
│   │   ├── logo.tsx
│   │   ├── note.tsx
│   │   ├── paragraph.tsx
│   │   ├── rule.tsx
│   │   ├── shell.tsx
│   │   └── title.tsx
│   ├── render.ts
│   ├── templates
│   │   ├── call-to-action.tsx
│   │   └── weekly-summary.tsx
│   └── theme.ts
├── env.ts
├── projections
│   ├── body-part-measurements.projector.ts
│   ├── body-parts.projector.ts
│   ├── body-weight-measurements.projector.ts
│   ├── daily-steps.projector.ts
│   ├── exercise-categories.projector.ts
│   ├── exercise-category-assignments.projector.ts
│   ├── exercises.projector.ts
│   ├── plan-section-exercise-instructions.projector.ts
│   ├── plan-section-movements.projector.ts
│   ├── plan-sections.projector.ts
│   ├── plans.projector.ts
│   ├── preferences.projector.ts
│   ├── profile-avatars.projector.ts
│   ├── weekly-summaries.projector.ts
│   ├── workout-exercises.projector.ts
│   ├── workout-logged-sets.projector.ts
│   └── workouts.projector.ts
├── register-command-handlers.ts
├── register-cron-tasks.ts
├── register-event-handlers.ts
├── register-projectors.ts
├── schema.ts
├── tools
│   ├── build-info-config.adapter.ts
│   ├── command-bus.ts
│   ├── cron-scheduler.adapter.ts
│   ├── event-bus.ts
│   ├── event-handler.ts
│   ├── event-store.ts
│   ├── event-stream-eraser.ts
│   ├── event-upcaster.ts
│   ├── hash-content.strategy.ts
│   ├── job-queue.adapter.ts
│   ├── prerequisites.ts
│   ├── shield-auth.strategy.ts
│   ├── shield-basic-auth.strategy.ts
│   ├── shield-captcha.strategy.ts
│   ├── shield-rate-limit.strategy.ts
│   ├── shield-security.strategy.ts
│   ├── shield-timeout.strategy.ts
│   └── translations-provider.adapter.ts
└── translations
    ├── en.json
    └── pl.json
```
