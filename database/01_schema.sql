-- IZININ · Skema MySQL/MariaDB (XAMPP). Impor lewat phpMyAdmin setelah memilih database `izinin`.
SET NAMES utf8mb4;
SET time_zone = '+00:00';
SET FOREIGN_KEY_CHECKS = 0;

-- Kredensial dipisah dari profil. password_hash = bcrypt; tidak pernah dikirim ke browser.
CREATE TABLE users (
  id            CHAR(36)     NOT NULL PRIMARY KEY,
  email         VARCHAR(254) NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  last_login_at DATETIME NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_users_email (email),
  CONSTRAINT chk_users_email CHECK (email = LOWER(email))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sesi login: yang disimpan adalah SHA-256 dari token cookie, bukan tokennya.
CREATE TABLE sessions (
  token_hash CHAR(64) NOT NULL PRIMARY KEY,
  user_id    CHAR(36) NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_sessions_user (user_id),
  KEY idx_sessions_expires (expires_at),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Pembatas percobaan login
CREATE TABLE login_attempts (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email      VARCHAR(254) NOT NULL,
  ip         VARCHAR(64)  NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_attempts_email (email, created_at),
  KEY idx_attempts_ip (ip, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 1. companies (next_* = penghitung nomor, dipakai di dalam transaksi)
CREATE TABLE companies (
  id               CHAR(36)     NOT NULL PRIMARY KEY,
  name             VARCHAR(120) NOT NULL,
  company_code     VARCHAR(40)  NOT NULL,
  logo_path        VARCHAR(255) NULL,
  settings         JSON NULL,
  is_active        TINYINT(1)   NOT NULL DEFAULT 1,
  next_employee_no INT UNSIGNED NOT NULL DEFAULT 1,
  next_request_no  INT UNSIGNED NOT NULL DEFAULT 1,
  created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_companies_code (company_code),
  CONSTRAINT chk_companies_name CHECK (CHAR_LENGTH(TRIM(name)) >= 2),
  CONSTRAINT chk_companies_code CHECK (company_code REGEXP '^[a-z0-9-]{3,40}$')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. departments
CREATE TABLE departments (
  id         CHAR(36)    NOT NULL PRIMARY KEY,
  company_id CHAR(36)    NOT NULL,
  name       VARCHAR(80) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_dept_company_name (company_id, name),
  UNIQUE KEY uq_dept_id_company (id, company_id),
  CONSTRAINT fk_dept_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. profiles
CREATE TABLE profiles (
  id                CHAR(36)     NOT NULL PRIMARY KEY,
  company_id        CHAR(36)     NOT NULL,
  employee_number   VARCHAR(30)  NOT NULL,
  full_name         VARCHAR(120) NOT NULL,
  email             VARCHAR(254) NOT NULL,
  phone             VARCHAR(20)  NULL,
  avatar_path       VARCHAR(255) NULL,
  department_id     CHAR(36)     NULL,
  job_title         VARCHAR(80)  NULL,
  hire_date         DATE NULL,
  role              ENUM('employee','hr') NOT NULL DEFAULT 'employee',
  employment_status ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_profiles_company_empno (company_id, employee_number),
  UNIQUE KEY uq_profiles_company_email (company_id, email),
  UNIQUE KEY uq_profiles_id_company (id, company_id),
  KEY idx_profiles_company (company_id, role, employment_status),
  CONSTRAINT fk_profiles_user    FOREIGN KEY (id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_profiles_company FOREIGN KEY (company_id) REFERENCES companies(id),
  CONSTRAINT fk_profiles_dept    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
  CONSTRAINT chk_profiles_name  CHECK (CHAR_LENGTH(TRIM(full_name)) >= 2),
  CONSTRAINT chk_profiles_email CHECK (email REGEXP '^[^@ ]+@[^@ ]+[.][^@ ]+$'),
  CONSTRAINT chk_profiles_phone CHECK (phone IS NULL OR phone REGEXP '^[+]?[0-9 ()-]{6,20}$')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. invitations (hanya hash yang disimpan)
CREATE TABLE invitations (
  id              CHAR(36) NOT NULL PRIMARY KEY,
  company_id      CHAR(36) NOT NULL,
  invitation_type ENUM('email','company_code') NOT NULL,
  invited_email   VARCHAR(254) NULL,
  token_hash      CHAR(64) NULL,
  code_hash       CHAR(64) NULL,
  created_by      CHAR(36) NOT NULL,
  expires_at      DATETIME NOT NULL,
  max_uses        INT UNSIGNED NOT NULL DEFAULT 1,
  used_count      INT UNSIGNED NOT NULL DEFAULT 0,
  is_active       TINYINT(1) NOT NULL DEFAULT 1,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_inv_token (token_hash),
  UNIQUE KEY uq_inv_code (code_hash),
  KEY idx_inv_company (company_id, is_active, expires_at),
  CONSTRAINT fk_inv_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  CONSTRAINT fk_inv_creator FOREIGN KEY (created_by, company_id) REFERENCES profiles(id, company_id),
  CONSTRAINT chk_inv_uses CHECK (max_uses >= 1 AND used_count <= max_uses),
  CONSTRAINT chk_inv_type CHECK (
    (invitation_type = 'email' AND invited_email IS NOT NULL AND token_hash IS NOT NULL AND code_hash IS NULL AND max_uses = 1)
 OR (invitation_type = 'company_code' AND invited_email IS NULL AND code_hash IS NOT NULL AND token_hash IS NULL)
  )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. leave_types
CREATE TABLE leave_types (
  id                CHAR(36)    NOT NULL PRIMARY KEY,
  company_id        CHAR(36)    NOT NULL,
  name              VARCHAR(60) NOT NULL,
  description       VARCHAR(255) NULL,
  requires_document TINYINT(1)  NOT NULL DEFAULT 0,
  is_active         TINYINT(1)  NOT NULL DEFAULT 1,
  policy_settings   JSON NULL,
  created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_lt_company_name (company_id, name),
  UNIQUE KEY uq_lt_id_company (id, company_id),
  CONSTRAINT fk_lt_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. leave_requests
CREATE TABLE leave_requests (
  id             CHAR(36)    NOT NULL PRIMARY KEY,
  company_id     CHAR(36)    NOT NULL,
  request_number VARCHAR(30) NOT NULL,
  employee_id    CHAR(36)    NOT NULL,
  leave_type_id  CHAR(36)    NOT NULL,
  start_date     DATE NOT NULL,
  end_date       DATE NOT NULL,
  duration_days  INT UNSIGNED NOT NULL,
  reason         VARCHAR(500) NOT NULL,
  document_path  VARCHAR(255) NULL,
  status         ENUM('pending','approved','rejected','cancelled') NOT NULL DEFAULT 'pending',
  submitted_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_by    CHAR(36) NULL,
  reviewed_at    DATETIME NULL,
  hr_note        VARCHAR(500) NULL,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_lr_number (company_id, request_number),
  KEY idx_lr_company_status (company_id, status, submitted_at),
  KEY idx_lr_employee (employee_id, submitted_at),
  KEY idx_lr_dates (company_id, start_date, end_date),
  CONSTRAINT fk_lr_company  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  CONSTRAINT fk_lr_employee FOREIGN KEY (employee_id, company_id) REFERENCES profiles(id, company_id),
  CONSTRAINT fk_lr_type     FOREIGN KEY (leave_type_id, company_id) REFERENCES leave_types(id, company_id),
  CONSTRAINT fk_lr_reviewer FOREIGN KEY (reviewed_by, company_id) REFERENCES profiles(id, company_id),
  CONSTRAINT chk_lr_dates    CHECK (end_date >= start_date),
  CONSTRAINT chk_lr_duration CHECK (duration_days > 0),
  CONSTRAINT chk_lr_reason   CHECK (CHAR_LENGTH(TRIM(reason)) >= 5),
  CONSTRAINT chk_lr_decision CHECK (
    (status = 'pending' AND reviewed_by IS NULL AND reviewed_at IS NULL)
 OR (status IN ('approved','rejected') AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL)
 OR (status = 'cancelled' AND reviewed_by IS NULL)
  ),
  CONSTRAINT chk_lr_reject_note CHECK (status <> 'rejected' OR CHAR_LENGTH(TRIM(COALESCE(hr_note, ''))) > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. notifications
CREATE TABLE notifications (
  id               CHAR(36)     NOT NULL PRIMARY KEY,
  company_id       CHAR(36)     NOT NULL,
  recipient_id     CHAR(36)     NOT NULL,
  leave_request_id CHAR(36)     NULL,
  title            VARCHAR(160) NOT NULL,
  message          VARCHAR(500) NOT NULL,
  type             VARCHAR(40)  NOT NULL,
  read_at          DATETIME NULL,
  created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_notif_recipient (recipient_id, created_at),
  CONSTRAINT fk_notif_company   FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  CONSTRAINT fk_notif_recipient FOREIGN KEY (recipient_id) REFERENCES profiles(id) ON DELETE CASCADE,
  CONSTRAINT fk_notif_request   FOREIGN KEY (leave_request_id) REFERENCES leave_requests(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. leave_balances (dipakai bila leave_types.policy_settings.uses_balance = true)
CREATE TABLE leave_balances (
  id            CHAR(36) NOT NULL PRIMARY KEY,
  company_id    CHAR(36) NOT NULL,
  employee_id   CHAR(36) NOT NULL,
  leave_type_id CHAR(36) NOT NULL,
  year          SMALLINT UNSIGNED NOT NULL,
  quota_days    INT UNSIGNED NOT NULL,
  used_days     INT UNSIGNED NOT NULL DEFAULT 0,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_balance (employee_id, leave_type_id, year),
  CONSTRAINT fk_bal_company  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  CONSTRAINT fk_bal_employee FOREIGN KEY (employee_id) REFERENCES profiles(id) ON DELETE CASCADE,
  CONSTRAINT fk_bal_type     FOREIGN KEY (leave_type_id) REFERENCES leave_types(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. company_holidays
CREATE TABLE company_holidays (
  id           CHAR(36)     NOT NULL PRIMARY KEY,
  company_id   CHAR(36)     NOT NULL,
  holiday_date DATE         NOT NULL,
  name         VARCHAR(120) NOT NULL,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_holiday (company_id, holiday_date),
  CONSTRAINT fk_hol_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. audit_logs (append-only; metadata tidak boleh berisi rahasia)
CREATE TABLE audit_logs (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  company_id  CHAR(36) NULL,
  actor_id    CHAR(36) NULL,
  action      VARCHAR(60) NOT NULL,
  entity_type VARCHAR(40) NOT NULL,
  entity_id   VARCHAR(64) NULL,
  metadata    JSON NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_audit_company (company_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

DELIMITER $$
CREATE TRIGGER audit_no_update BEFORE UPDATE ON audit_logs FOR EACH ROW
BEGIN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'audit_logs_append_only'; END$$
CREATE TRIGGER audit_no_delete BEFORE DELETE ON audit_logs FOR EACH ROW
BEGIN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'audit_logs_append_only'; END$$

-- Keputusan final tidak bisa diubah; reviewer harus HR aktif di perusahaan yang sama.
CREATE TRIGGER lr_guard BEFORE UPDATE ON leave_requests FOR EACH ROW
BEGIN
  IF OLD.status <> 'pending' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'final_decision_immutable';
  END IF;
  IF NEW.id <> OLD.id OR NEW.company_id <> OLD.company_id OR NEW.employee_id <> OLD.employee_id
     OR NEW.request_number <> OLD.request_number OR NEW.submitted_at <> OLD.submitted_at THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'immutable_columns';
  END IF;
  IF NEW.status IN ('approved','rejected') THEN
    IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = NEW.reviewed_by AND role = 'hr' AND employment_status = 'active') THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'reviewer_must_be_hr';
    END IF;
    IF NEW.reviewed_by = NEW.employee_id THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'cannot_review_own_request';
    END IF;
  END IF;
END$$
DELIMITER ;
