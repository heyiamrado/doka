CREATE TYPE "public"."session_status" AS ENUM('active', 'paused', 'ended');--> statement-breakpoint
CREATE TABLE "day_sessions" (
	"id" uuid PRIMARY KEY NOT NULL,
	"trip_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"day_id" uuid NOT NULL,
	"status" "session_status" NOT NULL,
	"started_at" timestamp with time zone NOT NULL,
	"ended_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "track_points" (
	"session_id" uuid NOT NULL,
	"at" timestamp with time zone NOT NULL,
	"lat" double precision NOT NULL,
	"lng" double precision NOT NULL,
	"gap" boolean DEFAULT false NOT NULL,
	CONSTRAINT "track_points_session_id_at_pk" PRIMARY KEY("session_id","at")
);
--> statement-breakpoint
ALTER TABLE "day_sessions" ADD CONSTRAINT "day_sessions_trip_id_trips_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trips"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "day_sessions" ADD CONSTRAINT "day_sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "day_sessions" ADD CONSTRAINT "day_sessions_day_id_days_id_fk" FOREIGN KEY ("day_id") REFERENCES "public"."days"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "track_points" ADD CONSTRAINT "track_points_session_id_day_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."day_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "day_sessions_trip_user_idx" ON "day_sessions" USING btree ("trip_id","user_id");