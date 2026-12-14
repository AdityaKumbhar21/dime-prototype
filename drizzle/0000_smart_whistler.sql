CREATE TABLE "events" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"session_id" text,
	"name" text NOT NULL,
	"props" jsonb,
	"source" text,
	"is_sample" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "leads" (
	"id" text PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"result_id" text NOT NULL,
	"name" text NOT NULL,
	"contact" text NOT NULL,
	"contact_type" text NOT NULL,
	"consent" boolean NOT NULL,
	"consent_text" text NOT NULL,
	"interest" text NOT NULL,
	"is_sample" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quiz_results" (
	"id" text PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"answers" jsonb NOT NULL,
	"total" integer NOT NULL,
	"safety" integer NOT NULL,
	"stability" integer NOT NULL,
	"freedom" integer NOT NULL,
	"band" text NOT NULL,
	"action_ids" text[] NOT NULL,
	"age" text NOT NULL,
	"life_stage" text NOT NULL,
	"work" text NOT NULL,
	"income" text NOT NULL,
	"source" text,
	"session_id" text,
	"is_sample" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rate_limits" (
	"key" text PRIMARY KEY NOT NULL,
	"count" integer NOT NULL,
	"window_start" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "leads" ADD CONSTRAINT "leads_result_id_quiz_results_id_fk" FOREIGN KEY ("result_id") REFERENCES "public"."quiz_results"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "events_name_created_idx" ON "events" USING btree ("name","created_at");--> statement-breakpoint
CREATE INDEX "events_session_idx" ON "events" USING btree ("session_id");--> statement-breakpoint
CREATE UNIQUE INDEX "leads_result_id_uq" ON "leads" USING btree ("result_id");--> statement-breakpoint
CREATE INDEX "leads_created_idx" ON "leads" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "quiz_results_created_idx" ON "quiz_results" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "quiz_results_band_idx" ON "quiz_results" USING btree ("band");--> statement-breakpoint
CREATE INDEX "quiz_results_income_idx" ON "quiz_results" USING btree ("income");