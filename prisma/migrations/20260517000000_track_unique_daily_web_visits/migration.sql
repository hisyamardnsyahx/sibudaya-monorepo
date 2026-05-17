-- Add visitor identity and date bucket for unique daily web visit counting.
ALTER TABLE "web_visits" ADD COLUMN "visitor_id" VARCHAR(128);
ALTER TABLE "web_visits" ADD COLUMN "visit_date" DATE;

-- Backfill legacy pageview rows into best-effort daily visitor sessions.
UPDATE "web_visits"
SET
  "visitor_id" = CASE
    WHEN "ip_address" IS NULL AND "user_agent" IS NULL THEN CONCAT('legacy-', "id"::text)
    ELSE CONCAT('fallback-', md5(CONCAT(COALESCE("ip_address", 'unknown-ip'), '|', COALESCE("user_agent", 'unknown-user-agent'))))
  END,
  "visit_date" = "visited_at"::date
WHERE "visitor_id" IS NULL OR "visit_date" IS NULL;

-- Keep one legacy row per visitor/date before enforcing uniqueness.
DELETE FROM "web_visits" current_visit
USING "web_visits" earlier_visit
WHERE current_visit."id" > earlier_visit."id"
  AND current_visit."visitor_id" = earlier_visit."visitor_id"
  AND current_visit."visit_date" = earlier_visit."visit_date";

ALTER TABLE "web_visits" ALTER COLUMN "visitor_id" SET NOT NULL;
ALTER TABLE "web_visits" ALTER COLUMN "visit_date" SET NOT NULL;

CREATE UNIQUE INDEX "web_visits_visitor_id_visit_date_key" ON "web_visits"("visitor_id", "visit_date");
CREATE INDEX "web_visits_visit_date_idx" ON "web_visits"("visit_date");
