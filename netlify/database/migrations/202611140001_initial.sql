CREATE TABLE "accounts" (
	"id" text PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"created_at" text NOT NULL
);

CREATE TABLE "attempts" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"scope" text DEFAULT '' NOT NULL,
	"case_id" text NOT NULL,
	"result" text NOT NULL,
	"details" text NOT NULL,
	"answers" text NOT NULL,
	"reflection" text NOT NULL,
	"guidance_views" integer DEFAULT 0 NOT NULL,
	"created_at" text NOT NULL
);

CREATE INDEX "attempts_user_scope" ON "attempts" ("user_id","scope");
CREATE INDEX "attempts_scope" ON "attempts" ("scope");
CREATE TABLE "cohorts" (
	"id" text PRIMARY KEY NOT NULL,
	"owner_id" text NOT NULL,
	"name" text NOT NULL,
	"code" text NOT NULL,
	"closed" integer DEFAULT 0 NOT NULL,
	"created_at" text NOT NULL
);

CREATE UNIQUE INDEX "cohorts_code_unique" ON "cohorts" ("code");
CREATE TABLE "drafts" (
	"user_id" text NOT NULL,
	"scope" text DEFAULT '' NOT NULL,
	"case_id" text NOT NULL,
	"data" text NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"updated_at" text NOT NULL,
	PRIMARY KEY("user_id", "scope", "case_id")
);

CREATE TABLE "guidance" (
	"user_id" text NOT NULL,
	"scope" text DEFAULT '' NOT NULL,
	"case_id" text NOT NULL,
	"views" integer DEFAULT 0 NOT NULL,
	PRIMARY KEY("user_id", "scope", "case_id")
);

CREATE TABLE "imports" (
	"user_id" text PRIMARY KEY NOT NULL,
	"history" text NOT NULL,
	"created_at" text NOT NULL
);

CREATE TABLE "members" (
	"group_id" text NOT NULL,
	"user_id" text NOT NULL,
	"status" text NOT NULL,
	"requested_at" text NOT NULL,
	"approved_at" text,
	PRIMARY KEY("group_id", "user_id")
);

CREATE TABLE "reviews" (
	"attempt_id" text PRIMARY KEY NOT NULL,
	"teacher_id" text NOT NULL,
	"feedback" text NOT NULL,
	"updated_at" text NOT NULL
);

CREATE TABLE "activities" (
	"id" text PRIMARY KEY NOT NULL,
	"group_id" text NOT NULL,
	"title" text NOT NULL,
	"instructions" text NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"case_ids" text NOT NULL,
	"case_snapshot" text NOT NULL,
	"rubric" text NOT NULL,
	"max_attempts" integer DEFAULT 1 NOT NULL,
	"allow_hints" integer DEFAULT 0 NOT NULL,
	"allow_late" integer DEFAULT 0 NOT NULL,
	"due_at" text,
	"grades_published" integer DEFAULT 0 NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" text NOT NULL
);

CREATE TABLE "assessment_audit" (
	"id" text PRIMARY KEY NOT NULL,
	"activity_id" text NOT NULL,
	"actor_id" text NOT NULL,
	"event" text NOT NULL,
	"data" text NOT NULL,
	"created_at" text NOT NULL
);

CREATE TABLE "assignment_drafts" (
	"activity_id" text NOT NULL,
	"user_id" text NOT NULL,
	"data" text NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"updated_at" text NOT NULL,
	PRIMARY KEY("activity_id", "user_id")
);

CREATE TABLE "assignment_guidance" (
	"activity_id" text NOT NULL,
	"user_id" text NOT NULL,
	"views" integer DEFAULT 0 NOT NULL,
	PRIMARY KEY("activity_id", "user_id")
);

CREATE TABLE "grades" (
	"activity_id" text NOT NULL,
	"user_id" text NOT NULL,
	"submission_id" text NOT NULL,
	"scores" text NOT NULL,
	"total" real NOT NULL,
	"feedback" text NOT NULL,
	"graded_at" text NOT NULL,
	"teacher_id" text NOT NULL,
	PRIMARY KEY("activity_id", "user_id")
);

CREATE TABLE "submissions" (
	"id" text PRIMARY KEY NOT NULL,
	"activity_id" text NOT NULL,
	"user_id" text NOT NULL,
	"attempt_no" integer NOT NULL,
	"request_id" text NOT NULL,
	"data" text NOT NULL,
	"diagnostics" text NOT NULL,
	"submitted_at" text NOT NULL,
	"is_late" integer DEFAULT 0 NOT NULL,
	"guidance_views" integer DEFAULT 0 NOT NULL
);

CREATE INDEX "submissions_activity_user" ON "submissions" ("activity_id","user_id");
CREATE UNIQUE INDEX "submission_request" ON "submissions" ("activity_id","user_id","request_id");
CREATE UNIQUE INDEX "submission_attempt" ON "submissions" ("activity_id","user_id","attempt_no");
ALTER TABLE "attempts" ADD FOREIGN KEY ("user_id") REFERENCES "accounts"("id") ON UPDATE no action ON DELETE no action;
ALTER TABLE "cohorts" ADD FOREIGN KEY ("owner_id") REFERENCES "accounts"("id") ON UPDATE no action ON DELETE no action;
ALTER TABLE "drafts" ADD FOREIGN KEY ("user_id") REFERENCES "accounts"("id") ON UPDATE no action ON DELETE no action;
ALTER TABLE "guidance" ADD FOREIGN KEY ("user_id") REFERENCES "accounts"("id") ON UPDATE no action ON DELETE no action;
ALTER TABLE "imports" ADD FOREIGN KEY ("user_id") REFERENCES "accounts"("id") ON UPDATE no action ON DELETE no action;
ALTER TABLE "members" ADD FOREIGN KEY ("group_id") REFERENCES "cohorts"("id") ON UPDATE no action ON DELETE no action;
ALTER TABLE "members" ADD FOREIGN KEY ("user_id") REFERENCES "accounts"("id") ON UPDATE no action ON DELETE no action;
ALTER TABLE "reviews" ADD FOREIGN KEY ("attempt_id") REFERENCES "attempts"("id") ON UPDATE no action ON DELETE no action;
ALTER TABLE "reviews" ADD FOREIGN KEY ("teacher_id") REFERENCES "accounts"("id") ON UPDATE no action ON DELETE no action;
ALTER TABLE "activities" ADD FOREIGN KEY ("group_id") REFERENCES "cohorts"("id") ON UPDATE no action ON DELETE no action;
ALTER TABLE "assessment_audit" ADD FOREIGN KEY ("activity_id") REFERENCES "activities"("id") ON UPDATE no action ON DELETE no action;
ALTER TABLE "assessment_audit" ADD FOREIGN KEY ("actor_id") REFERENCES "accounts"("id") ON UPDATE no action ON DELETE no action;
ALTER TABLE "assignment_drafts" ADD FOREIGN KEY ("activity_id") REFERENCES "activities"("id") ON UPDATE no action ON DELETE no action;
ALTER TABLE "assignment_drafts" ADD FOREIGN KEY ("user_id") REFERENCES "accounts"("id") ON UPDATE no action ON DELETE no action;
ALTER TABLE "assignment_guidance" ADD FOREIGN KEY ("activity_id") REFERENCES "activities"("id") ON UPDATE no action ON DELETE no action;
ALTER TABLE "assignment_guidance" ADD FOREIGN KEY ("user_id") REFERENCES "accounts"("id") ON UPDATE no action ON DELETE no action;
ALTER TABLE "grades" ADD FOREIGN KEY ("activity_id") REFERENCES "activities"("id") ON UPDATE no action ON DELETE no action;
ALTER TABLE "grades" ADD FOREIGN KEY ("user_id") REFERENCES "accounts"("id") ON UPDATE no action ON DELETE no action;
ALTER TABLE "grades" ADD FOREIGN KEY ("submission_id") REFERENCES "submissions"("id") ON UPDATE no action ON DELETE no action;
ALTER TABLE "grades" ADD FOREIGN KEY ("teacher_id") REFERENCES "accounts"("id") ON UPDATE no action ON DELETE no action;
ALTER TABLE "submissions" ADD FOREIGN KEY ("activity_id") REFERENCES "activities"("id") ON UPDATE no action ON DELETE no action;
ALTER TABLE "submissions" ADD FOREIGN KEY ("user_id") REFERENCES "accounts"("id") ON UPDATE no action ON DELETE no action;
