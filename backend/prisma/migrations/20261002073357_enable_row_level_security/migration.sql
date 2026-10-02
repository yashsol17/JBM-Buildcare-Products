-- Supabase's Security Advisor flags every public table without Row Level
-- Security as critical, because Supabase auto-exposes the public schema
-- through its PostgREST API (callable with just the project's anon key) —
-- without RLS, anyone with that key could read or write every row directly,
-- bypassing this app's own backend and its auth checks entirely.
--
-- This app never uses that API or the anon/authenticated Supabase roles —
-- the backend talks to Postgres directly over Prisma as the `postgres` role,
-- which (like `service_role`) bypasses RLS by Postgres design regardless of
-- policies. So enabling RLS here with no policies closes the PostgREST hole
-- while leaving the backend's own access completely unaffected: no policy
-- means "no access for anon/authenticated", not "no access at all".

ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "push_tokens" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "customer_preferred_products" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "customer_documents" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "customer_notes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "complaints" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "complaint_attachments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "email_verifications" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "password_resets" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "sessions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "categories" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "products" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "product_variants" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "stock_movements" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "raw_materials" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "raw_material_movements" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "product_batches" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "crm_activity_log" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "leads" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "tasks" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "product_images" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "product_videos" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "addresses" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "carts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "cart_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "orders" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "reviews" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "order_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "payments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "quote_requests" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "quote_request_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "quotations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "quotation_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "notifications" ENABLE ROW LEVEL SECURITY;
