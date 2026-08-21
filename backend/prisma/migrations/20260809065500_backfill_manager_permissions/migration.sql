-- Existing MANAGER accounts predate granular permissions and would otherwise
-- land on an empty permission set (i.e. silently lose all access). Seed them
-- with the capabilities the MANAGER role implicitly had before this change.
UPDATE "users"
SET "permissions" = ARRAY['MANAGE_PRODUCTS', 'MANAGE_ORDERS']::"Permission"[]
WHERE "role" = 'MANAGER'
  AND cardinality("permissions") = 0;
