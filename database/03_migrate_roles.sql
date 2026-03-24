-- ============================================================
--  MedCore Hospital ERP  |  Role Migration Fix
--  Run this in MySQL Workbench or CLI:
--  mysql -u root -p hospital_db < database/03_migrate_roles.sql
-- ============================================================
USE hospital_db;

-- Disable safe update mode for this session
SET SQL_SAFE_UPDATES = 0;

-- ── Step 1: Change role column from ENUM to VARCHAR ──────────
-- ENUM has a fixed length limit; VARCHAR handles any new role names
ALTER TABLE users
  MODIFY COLUMN role VARCHAR(30) NOT NULL DEFAULT 'RECEPTIONIST';

-- ── Step 2: Migrate old role values ─────────────────────────
UPDATE users SET role = 'RECEPTIONIST' WHERE role = 'STAFF';
UPDATE users SET role = 'PHARMACIST'   WHERE role = 'pharmacist1';

-- ── Step 3: Fix existing pharmacist1 / staff1 accounts ──────
UPDATE users SET role = 'PHARMACIST'   WHERE username = 'pharmacist1';
UPDATE users SET role = 'RECEPTIONIST' WHERE username = 'staff1';

-- ── Step 4: Upsert all demo accounts ────────────────────────
-- Password for ALL = Admin@123
INSERT INTO users (username, password, email, full_name, role, is_active) VALUES
('receptionist', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBaIW4Tje8aWey', 'reception@medcore.com', 'Sara Reception',  'RECEPTIONIST',  1),
('pharmacist',   '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBaIW4Tje8aWey', 'pharma@medcore.com',   'Mike Pharmacist', 'PHARMACIST',    1),
('billing',      '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBaIW4Tje8aWey', 'billing@medcore.com',  'Tom Billing',     'BILLING_STAFF', 1),
('lab',          '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBaIW4Tje8aWey', 'lab@medcore.com',      'Lisa Lab',        'LAB_STAFF',     1)
ON DUPLICATE KEY UPDATE
  role      = VALUES(role),
  password  = VALUES(password),
  is_active = 1;

-- ── Step 5: Make sure all existing users have correct password
UPDATE users SET
  password  = '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBaIW4Tje8aWey',
  is_active = 1
WHERE username IN ('admin','dr.chen','dr.patel','dr.rodriguez','dr.kim','dr.sharma','dr.thompson','pharmacist1','staff1');

-- Re-enable safe update mode
SET SQL_SAFE_UPDATES = 1;

-- ── Verify ───────────────────────────────────────────────────
SELECT id, username, full_name, role, is_active FROM users ORDER BY id;
