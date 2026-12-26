CREATE TABLE `planSectionMovements` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`planId` text(36) NOT NULL,
	`planSectionId` text(36) NOT NULL,
	`name` text NOT NULL,
	`position` integer NOT NULL,
	`userId` text(36) NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `planSectionMovements_planSectionId_idx` ON `planSectionMovements` (`planSectionId`);--> statement-breakpoint
INSERT INTO `planSectionMovements`("id", "planId", "planSectionId", "name", "position", "userId", "createdAt", "updatedAt") SELECT "instruction"."id", "instruction"."planId", "instruction"."planSectionId", "exercise"."name", "instruction"."position", "instruction"."userId", "instruction"."createdAt", "instruction"."updatedAt" FROM `planSectionExerciseInstructions` AS "instruction" LEFT JOIN `exercises` AS "exercise" ON "exercise"."id" = "instruction"."exerciseId";--> statement-breakpoint
CREATE TABLE `__new_planSectionExerciseInstructions` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`planId` text(36) NOT NULL,
	`planSectionId` text(36) NOT NULL,
	`movementId` text(36) NOT NULL,
	`exerciseId` text(36) NOT NULL,
	`sets` integer NOT NULL,
	`reps` text NOT NULL,
	`progression` text DEFAULT 'double_progression' NOT NULL,
	`rir` integer,
	`position` integer DEFAULT 0 NOT NULL,
	`userId` text(36) NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_planSectionExerciseInstructions`("id", "planId", "planSectionId", "movementId", "exerciseId", "sets", "reps", "progression", "rir", "position", "userId", "createdAt", "updatedAt") SELECT "id", "planId", "planSectionId", "id", "exerciseId", "sets", "reps", "progression", "rir", 0, "userId", "createdAt", "updatedAt" FROM `planSectionExerciseInstructions`;--> statement-breakpoint
DROP TABLE `planSectionExerciseInstructions`;--> statement-breakpoint
ALTER TABLE `__new_planSectionExerciseInstructions` RENAME TO `planSectionExerciseInstructions`;--> statement-breakpoint
CREATE INDEX `planSectionExerciseInstructions_planSectionId_idx` ON `planSectionExerciseInstructions` (`planSectionId`);--> statement-breakpoint
CREATE INDEX `planSectionExerciseInstructions_movementId_idx` ON `planSectionExerciseInstructions` (`movementId`);--> statement-breakpoint
CREATE INDEX `planSectionExerciseInstructions_exerciseId_idx` ON `planSectionExerciseInstructions` (`exerciseId`);--> statement-breakpoint
ALTER TABLE `workoutExercises` ADD `movementName` text;
