CREATE TYPE "public"."place_category" AS ENUM('landmark', 'museum', 'nature', 'viewpoint', 'food', 'shopping', 'other');--> statement-breakpoint
CREATE TABLE "places" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"city" text NOT NULL,
	"category" "place_category" NOT NULL,
	"location" geometry(Point,4326) NOT NULL,
	"radius" integer NOT NULL,
	"refreshed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "places_usage" (
	"day" date NOT NULL,
	"kind" text NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "places_usage_day_kind_pk" PRIMARY KEY("day","kind")
);
