CREATE TABLE "invite_codes" (
	"code" text PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "trips" ADD COLUMN "deleted_at" timestamp with time zone;--> statement-breakpoint
INSERT INTO "invite_codes" ("code", "created_at") SELECT "invite_code", "created_at" FROM "trips" ON CONFLICT DO NOTHING;--> statement-breakpoint
ALTER TABLE "trips" ADD CONSTRAINT "trips_invite_code_invite_codes_code_fk" FOREIGN KEY ("invite_code") REFERENCES "public"."invite_codes"("code") ON DELETE no action ON UPDATE no action;