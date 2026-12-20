CREATE TYPE "public"."expense_category" AS ENUM('food', 'transport', 'stay', 'tickets', 'shopping', 'other');--> statement-breakpoint
CREATE TABLE "budget_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"trip_id" uuid NOT NULL,
	"category" "expense_category" NOT NULL,
	"limit_minor" bigint,
	"extra_minor" bigint DEFAULT 0 NOT NULL,
	CONSTRAINT "budget_categories_trip_category_unique" UNIQUE("trip_id","category"),
	CONSTRAINT "budget_categories_amounts_check" CHECK ("budget_categories"."limit_minor" >= 0 and "budget_categories"."extra_minor" >= 0)
);
--> statement-breakpoint
ALTER TABLE "budget_categories" ADD CONSTRAINT "budget_categories_trip_id_trips_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trips"("id") ON DELETE cascade ON UPDATE no action;