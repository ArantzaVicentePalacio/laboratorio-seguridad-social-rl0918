CREATE TABLE `activities` (
	`id` text PRIMARY KEY NOT NULL,
	`group_id` text NOT NULL,
	`title` text NOT NULL,
	`instructions` text NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`case_ids` text NOT NULL,
	`case_snapshot` text NOT NULL,
	`rubric` text NOT NULL,
	`max_attempts` integer DEFAULT 1 NOT NULL,
	`allow_hints` integer DEFAULT 0 NOT NULL,
	`allow_late` integer DEFAULT 0 NOT NULL,
	`due_at` text,
	`grades_published` integer DEFAULT 0 NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`group_id`) REFERENCES `cohorts`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `assessment_audit` (
	`id` text PRIMARY KEY NOT NULL,
	`activity_id` text NOT NULL,
	`actor_id` text NOT NULL,
	`event` text NOT NULL,
	`data` text NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`activity_id`) REFERENCES `activities`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`actor_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `assignment_drafts` (
	`activity_id` text NOT NULL,
	`user_id` text NOT NULL,
	`data` text NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	`updated_at` text NOT NULL,
	PRIMARY KEY(`activity_id`, `user_id`),
	FOREIGN KEY (`activity_id`) REFERENCES `activities`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`user_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `assignment_guidance` (
	`activity_id` text NOT NULL,
	`user_id` text NOT NULL,
	`views` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`activity_id`, `user_id`),
	FOREIGN KEY (`activity_id`) REFERENCES `activities`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`user_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `grades` (
	`activity_id` text NOT NULL,
	`user_id` text NOT NULL,
	`submission_id` text NOT NULL,
	`scores` text NOT NULL,
	`total` real NOT NULL,
	`feedback` text NOT NULL,
	`graded_at` text NOT NULL,
	`teacher_id` text NOT NULL,
	PRIMARY KEY(`activity_id`, `user_id`),
	FOREIGN KEY (`activity_id`) REFERENCES `activities`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`user_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`submission_id`) REFERENCES `submissions`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`teacher_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `submissions` (
	`id` text PRIMARY KEY NOT NULL,
	`activity_id` text NOT NULL,
	`user_id` text NOT NULL,
	`attempt_no` integer NOT NULL,
	`request_id` text NOT NULL,
	`data` text NOT NULL,
	`diagnostics` text NOT NULL,
	`submitted_at` text NOT NULL,
	`is_late` integer DEFAULT 0 NOT NULL,
	`guidance_views` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`activity_id`) REFERENCES `activities`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`user_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `submissions_activity_user` ON `submissions` (`activity_id`,`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `submission_request` ON `submissions` (`activity_id`,`user_id`,`request_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `submission_attempt` ON `submissions` (`activity_id`,`user_id`,`attempt_no`);