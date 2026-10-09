-- Same reasoning as the earlier enable_row_level_security migration: every
-- public table needs RLS on or Supabase's PostgREST API exposes it directly
-- to the anon/authenticated roles. This app's backend talks to Postgres as
-- the `postgres` role, which bypasses RLS regardless, so this has no effect
-- on the app itself — it only closes the same hole for this one new table
-- that was missed when it was created.

ALTER TABLE "customer_discounts" ENABLE ROW LEVEL SECURITY;
