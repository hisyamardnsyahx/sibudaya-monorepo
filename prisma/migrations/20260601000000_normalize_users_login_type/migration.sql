-- Normalize users.login_type with deterministic precedence:
-- 1. Internal roles (ADMIN, SUPER_ADMIN, OPERATOR) -> EMAIL
-- 2. Linked lembaga records (excluding internal roles) -> NIK_LEMBAGA
-- This ensures consistent login channel behavior without schema changes.

-- Step 1: Normalize internal roles to EMAIL
UPDATE "users"
SET "login_type" = 'EMAIL'
WHERE "role" IN ('ADMIN', 'SUPER_ADMIN', 'OPERATOR')
  AND ("login_type" IS NULL OR btrim("login_type") = '' OR "login_type" NOT IN ('EMAIL', 'NIK_LEMBAGA'));

-- Step 2: Normalize linked lembaga records (excluding internal roles) to NIK_LEMBAGA
UPDATE "users" u
SET "login_type" = 'NIK_LEMBAGA'
FROM "lembaga_budaya" l
WHERE l."user_id" = u."user_id"
  AND u."role" NOT IN ('ADMIN', 'SUPER_ADMIN', 'OPERATOR')
  AND (u."login_type" IS NULL OR btrim(u."login_type") = '' OR u."login_type" NOT IN ('EMAIL', 'NIK_LEMBAGA'));
