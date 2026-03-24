-- ============================================================
--  MedCore Hospital ERP  |  Database Schema
--  Run:  mysql -u root -p < 01_schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS hospital_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hospital_db;

-- ── Users / Auth ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    username    VARCHAR(50)  UNIQUE NOT NULL,
    password    VARCHAR(255) NOT NULL,
    email       VARCHAR(100) UNIQUE NOT NULL,
    full_name   VARCHAR(100) NOT NULL,
    role        ENUM('ADMIN','DOCTOR','STAFF','PHARMACIST') NOT NULL DEFAULT 'STAFF',
    is_active   BOOLEAN DEFAULT TRUE,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ── Doctors ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS doctors (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    doctor_code         VARCHAR(10)  UNIQUE NOT NULL,
    full_name           VARCHAR(100) NOT NULL,
    specialization      VARCHAR(100),
    qualification       VARCHAR(200),
    phone               VARCHAR(20),
    email               VARCHAR(100) UNIQUE,
    availability_days   VARCHAR(100),
    experience_years    INT DEFAULT 0,
    rating              DECIMAL(3,2) DEFAULT 4.50,
    consultation_fee    DECIMAL(10,2) DEFAULT 150.00,
    bio                 TEXT,
    status              ENUM('Active','Inactive','On_Leave') NOT NULL DEFAULT 'Active',
    user_id             BIGINT,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ── Patients ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS patients (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    patient_code        VARCHAR(10)  UNIQUE NOT NULL,
    full_name           VARCHAR(100) NOT NULL,
    date_of_birth       DATE,
    gender              ENUM('Male','Female','Other'),
    blood_type          VARCHAR(5),
    phone               VARCHAR(20),
    email               VARCHAR(100),
    address             TEXT,
    city                VARCHAR(80),
    emergency_contact   VARCHAR(100),
    emergency_phone     VARCHAR(20),
    medical_history     TEXT,
    allergies           TEXT,
    current_medications TEXT,
    assigned_doctor_id  BIGINT,
    status              ENUM('Active','Inactive') NOT NULL DEFAULT 'Active',
    registered_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (assigned_doctor_id) REFERENCES doctors(id) ON DELETE SET NULL
);

-- ── Appointments ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS appointments (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    appointment_code    VARCHAR(12) UNIQUE NOT NULL,
    patient_id          BIGINT NOT NULL,
    doctor_id           BIGINT NOT NULL,
    appointment_date    DATE NOT NULL,
    appointment_time    TIME NOT NULL,
    type                ENUM('Consultation','Follow_up','New_Patient','Emergency','Referral') DEFAULT 'Consultation',
    status              ENUM('Pending','Confirmed','Completed','Cancelled','No_Show') DEFAULT 'Pending',
    chief_complaint     TEXT,
    diagnosis           TEXT,
    notes               TEXT,
    follow_up_date      DATE,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id)  REFERENCES doctors(id)  ON DELETE CASCADE
);

-- ── Visit Records ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS visit_records (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    appointment_id      BIGINT UNIQUE,
    patient_id          BIGINT NOT NULL,
    doctor_id           BIGINT NOT NULL,
    visit_date          DATE NOT NULL,
    weight_kg           DECIMAL(5,2),
    height_cm           DECIMAL(5,2),
    blood_pressure      VARCHAR(20),
    pulse_rate          INT,
    temperature_c       DECIMAL(4,1),
    oxygen_saturation   INT,
    chief_complaint     TEXT,
    diagnosis           TEXT,
    treatment_plan      TEXT,
    prescriptions_given BOOLEAN DEFAULT FALSE,
    follow_up_date      DATE,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL,
    FOREIGN KEY (patient_id)     REFERENCES patients(id)     ON DELETE CASCADE,
    FOREIGN KEY (doctor_id)      REFERENCES doctors(id)      ON DELETE CASCADE
);

-- ── Medicines ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS medicines (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    medicine_code       VARCHAR(10) UNIQUE NOT NULL,
    name                VARCHAR(150) NOT NULL,
    generic_name        VARCHAR(150),
    category            VARCHAR(100),
    manufacturer        VARCHAR(100),
    unit                VARCHAR(20) DEFAULT 'tabs',
    unit_price          DECIMAL(10,2) DEFAULT 0.00,
    stock_quantity      INT DEFAULT 0,
    minimum_stock       INT DEFAULT 50,
    expiry_date         DATE,
    batch_number        VARCHAR(50),
    location            VARCHAR(50),
    description         TEXT,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ── Prescriptions ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS prescriptions (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    rx_number           VARCHAR(12) UNIQUE NOT NULL,
    patient_id          BIGINT NOT NULL,
    doctor_id           BIGINT NOT NULL,
    appointment_id      BIGINT,
    prescription_date   DATE NOT NULL,
    notes               TEXT,
    status              ENUM('Pending','Dispensed','Cancelled') DEFAULT 'Pending',
    dispensed_at        TIMESTAMP NULL,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id)    REFERENCES patients(id)     ON DELETE CASCADE,
    FOREIGN KEY (doctor_id)     REFERENCES doctors(id)      ON DELETE CASCADE,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL
);

-- ── Prescription Items ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS prescription_items (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    prescription_id     BIGINT NOT NULL,
    medicine_id         BIGINT NOT NULL,
    dosage              VARCHAR(100),
    frequency           VARCHAR(100),
    duration            VARCHAR(50),
    quantity            INT DEFAULT 1,
    instructions        TEXT,
    FOREIGN KEY (prescription_id) REFERENCES prescriptions(id) ON DELETE CASCADE,
    FOREIGN KEY (medicine_id)     REFERENCES medicines(id)     ON DELETE RESTRICT
);

-- ── Invoices / Billing ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS invoices (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    invoice_number      VARCHAR(15) UNIQUE NOT NULL,
    patient_id          BIGINT NOT NULL,
    appointment_id      BIGINT,
    consultation_fee    DECIMAL(10,2) DEFAULT 0.00,
    pharmacy_charges    DECIMAL(10,2) DEFAULT 0.00,
    lab_charges         DECIMAL(10,2) DEFAULT 0.00,
    other_charges       DECIMAL(10,2) DEFAULT 0.00,
    discount            DECIMAL(10,2) DEFAULT 0.00,
    tax                 DECIMAL(10,2) DEFAULT 0.00,
    total_amount        DECIMAL(10,2) NOT NULL,
    paid_amount         DECIMAL(10,2) DEFAULT 0.00,
    status              ENUM('Unpaid','Paid','Partial','Cancelled') DEFAULT 'Unpaid',
    payment_method      ENUM('Cash','Card','Insurance','Online','Cheque') DEFAULT 'Cash',
    invoice_date        DATE NOT NULL,
    due_date            DATE,
    paid_at             TIMESTAMP NULL,
    notes               TEXT,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id)    REFERENCES patients(id)     ON DELETE CASCADE,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL
);

-- ── Medicine Stock Logs ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS stock_logs (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    medicine_id     BIGINT NOT NULL,
    change_type     ENUM('IN','OUT','ADJUSTMENT') NOT NULL,
    quantity_change INT NOT NULL,
    quantity_after  INT NOT NULL,
    reference       VARCHAR(50),
    notes           TEXT,
    created_by      BIGINT,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by)  REFERENCES users(id) ON DELETE SET NULL
);

-- ── Performance Indexes ───────────────────────────────────────
CREATE INDEX idx_patients_status      ON patients(status);
CREATE INDEX idx_patients_doctor      ON patients(assigned_doctor_id);
CREATE INDEX idx_appointments_date    ON appointments(appointment_date);
CREATE INDEX idx_appointments_status  ON appointments(status);
CREATE INDEX idx_appointments_patient ON appointments(patient_id);
CREATE INDEX idx_appointments_doctor  ON appointments(doctor_id);
CREATE INDEX idx_invoices_status      ON invoices(status);
CREATE INDEX idx_invoices_patient     ON invoices(patient_id);
CREATE INDEX idx_medicines_name       ON medicines(name);
CREATE INDEX idx_prescriptions_patient ON prescriptions(patient_id);

-- ── Lab Tests ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS lab_tests (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    patient_id      BIGINT NOT NULL,
    doctor_id       BIGINT NOT NULL,
    test_type       VARCHAR(100) NOT NULL,
    priority        VARCHAR(20) DEFAULT 'Normal',
    status          ENUM('REQUESTED','IN_PROGRESS','COMPLETED','CANCELLED') NOT NULL DEFAULT 'REQUESTED',
    request_date    DATE NOT NULL,
    result_date     DATE,
    result          TEXT,
    notes           TEXT,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id)  REFERENCES doctors(id)  ON DELETE CASCADE
);
CREATE INDEX idx_lab_status   ON lab_tests(status);
CREATE INDEX idx_lab_patient  ON lab_tests(patient_id);
CREATE INDEX idx_lab_doctor   ON lab_tests(doctor_id);

-- ── Role migration (run if upgrading from older version) ──────
-- ALTER TABLE users MODIFY COLUMN role
--   ENUM('ADMIN','DOCTOR','RECEPTIONIST','PHARMACIST','BILLING_STAFF','LAB_STAFF')
--   NOT NULL DEFAULT 'RECEPTIONIST';
