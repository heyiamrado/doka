ALTER TABLE "days" ADD CONSTRAINT "days_id_trip_unique" UNIQUE("id","trip_id");--> statement-breakpoint
CREATE TYPE "public"."stop_source" AS ENUM('check-in');--> statement-breakpoint
CREATE TYPE "public"."stop_visit" AS ENUM('arrived', 'skipped');--> statement-breakpoint
CREATE TABLE "stops" (
	"id" uuid PRIMARY KEY NOT NULL,
	"trip_id" uuid NOT NULL,
	"day_id" uuid NOT NULL,
	"place_id" text NOT NULL,
	"position" text COLLATE "C" NOT NULL,
	"time" text,
	"notes" text,
	"expected_cost_minor" bigint DEFAULT 0 NOT NULL,
	"visit" "stop_visit",
	"source" "stop_source",
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "stops_cost_check" CHECK ("stops"."expected_cost_minor" >= 0),
	CONSTRAINT "stops_time_check" CHECK ("stops"."time" ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$')
);
--> statement-breakpoint
ALTER TABLE "stops" ADD CONSTRAINT "stops_trip_id_trips_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trips"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stops" ADD CONSTRAINT "stops_day_trip_fk" FOREIGN KEY ("day_id","trip_id") REFERENCES "public"."days"("id","trip_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "stops_day_position_idx" ON "stops" USING btree ("day_id","position");--> statement-breakpoint
CREATE INDEX "stops_trip_id_idx" ON "stops" USING btree ("trip_id");--> statement-breakpoint
