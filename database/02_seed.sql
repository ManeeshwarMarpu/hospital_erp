-- ============================================================
--  MedCore Hospital ERP  |  Seed Data
--  Run AFTER schema:  mysql -u root -p hospital_db < 02_seed.sql
--  Default admin password: Admin@123
--  All user passwords: Admin@123  (bcrypt encoded)
-- ============================================================
USE hospital_db;

-- ── Users ────────────────────────────────────────────────────
-- Password for ALL users is: Admin@123
INSERT INTO users (username, password, email, full_name, role) VALUES
('admin',       '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBaIW4Tje8aWey', 'admin@medcore.com',        'System Administrator', 'ADMIN'),
('dr.chen',     '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBaIW4Tje8aWey', 'hchen@medcore.com',        'Dr. Helen Chen',       'DOCTOR'),
('dr.patel',    '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBaIW4Tje8aWey', 'rpatel@medcore.com',       'Dr. Raj Patel',        'DOCTOR'),
('dr.rodriguez','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBaIW4Tje8aWey', 'mrodriguez@medcore.com',   'Dr. Maria Rodriguez',  'DOCTOR'),
('dr.kim',      '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBaIW4Tje8aWey', 'jkim@medcore.com',         'Dr. James Kim',        'DOCTOR'),
('dr.sharma',   '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBaIW4Tje8aWey', 'psharma@medcore.com',      'Dr. Priya Sharma',     'DOCTOR'),
('dr.thompson', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBaIW4Tje8aWey', 'athompson@medcore.com',    'Dr. Alex Thompson',    'DOCTOR'),
('pharmacist1', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBaIW4Tje8aWey', 'pharmacy@medcore.com',     'John Pharmacy',        'PHARMACIST'),
('staff1',      '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBaIW4Tje8aWey', 'staff@medcore.com',        'Jane Staff',           'STAFF');

-- ── Doctors ──────────────────────────────────────────────────
INSERT INTO doctors (doctor_code, full_name, specialization, qualification, phone, email, availability_days, experience_years, rating, consultation_fee, status, user_id) VALUES
('D001','Dr. Helen Chen',      'Cardiology',        'MD, FACC',     '555-1001','hchen@medcore.com',      'Mon,Tue,Wed,Thu,Fri', 12, 4.9, 200.00, 'Active',   2),
('D002','Dr. Raj Patel',       'Endocrinology',     'MD, FACE',     '555-1002','rpatel@medcore.com',     'Mon,Wed,Fri',         8,  4.8, 180.00, 'Active',   3),
('D003','Dr. Maria Rodriguez', 'General Medicine',  'MD',           '555-1003','mrodriguez@medcore.com', 'Tue,Thu',             15, 4.7, 150.00, 'Active',   4),
('D004','Dr. James Kim',       'Pulmonology',       'MD, FCCP',     '555-1004','jkim@medcore.com',       'Mon,Tue,Wed,Thu,Fri', 10, 4.8, 190.00, 'Active',   5),
('D005','Dr. Priya Sharma',    'Orthopedics',       'MS Ortho',     '555-1005','psharma@medcore.com',    'Mon,Tue,Wed,Thu',     6,  4.6, 175.00, 'On_Leave', 6),
('D006','Dr. Alex Thompson',   'Neurology',         'MD, PhD',      '555-1006','athompson@medcore.com',  'Wed,Thu,Fri',         14, 4.9, 220.00, 'Active',   7);

-- ── Patients ─────────────────────────────────────────────────
INSERT INTO patients (patient_code, full_name, date_of_birth, gender, blood_type, phone, email, address, city, emergency_contact, emergency_phone, medical_history, allergies, assigned_doctor_id, status) VALUES
('P001','Sarah Johnson',   '1991-06-15','Female','A+','555-2341','sarah@email.com',   '123 Oak St',    'Austin',      'John Johnson',   '555-2342','Hypertension since 2018',          'Penicillin',   1,'Active'),
('P002','Michael Torres',  '1967-03-22','Male',  'O-','555-8821','mtorres@email.com', '456 Elm Ave',   'Houston',     'Ana Torres',     '555-8822','Type 2 Diabetes, Hypertension',     'None',         2,'Active'),
('P003','Emma Wilson',     '2001-11-08','Female','B+','555-3312','emma@email.com',    '789 Pine Rd',   'Dallas',      'Mark Wilson',    '555-3313','No significant history',            'Sulfa drugs',  3,'Active'),
('P004','James Brown',     '1958-07-30','Male',  'AB+','555-9901','jbrown@email.com', '321 Maple Ct',  'San Antonio', 'Mary Brown',     '555-9902','Cardiac arrhythmia, CABG 2020',     'Aspirin',      4,'Inactive'),
('P005','Linda Martinez',  '1980-02-14','Female','A-','555-4567','linda@email.com',   '654 Cedar Ln',  'Fort Worth',  'Carlos Martinez','555-4568','Asthma, Seasonal allergies',        'Pollen',       1,'Active'),
('P006','Robert Davis',    '1973-09-05','Male',  'O+','555-7788','rdavis@email.com',  '987 Birch Dr',  'El Paso',     'Susan Davis',    '555-7789','Rheumatoid arthritis',              'NSAIDs',       2,'Active'),
('P007','Jennifer Lee',    '1987-12-19','Female','B-','555-3344','jlee@email.com',    '147 Willow Way','Austin',      'David Lee',      '555-3345','Chronic migraines',                 'Codeine',      3,'Active'),
('P008','William Clark',   '1953-04-25','Male',  'A+','555-5566','wclark@email.com',  '258 Spruce St', 'Lubbock',     'Betty Clark',    '555-5567','COPD, Former smoker',               'None',         4,'Inactive'),
('P009','Patricia Garcia', '1995-08-11','Female','AB-','555-6677','pgarcia@email.com','369 Aspen Ave', 'Austin',      'Miguel Garcia',  '555-6678','Anxiety disorder',                  'Latex',        3,'Active'),
('P010','Thomas Anderson', '1970-01-30','Male',  'O+','555-4433','tanderson@email.com','741 Maple Rd', 'Houston',     'Karen Anderson', '555-4434','Hypertension, High cholesterol',    'None',         1,'Active');

-- ── Appointments ─────────────────────────────────────────────
INSERT INTO appointments (appointment_code, patient_id, doctor_id, appointment_date, appointment_time, type, status, chief_complaint, diagnosis) VALUES
('APT-001', 1, 1, '2025-03-22', '09:00:00', 'Follow_up',    'Confirmed',  'BP check',             'Hypertension - controlled'),
('APT-002', 2, 2, '2025-03-22', '10:30:00', 'Consultation', 'Pending',    'Blood sugar elevated', 'Type 2 Diabetes - review'),
('APT-003', 3, 3, '2025-03-22', '11:00:00', 'New_Patient',  'Confirmed',  'Annual checkup',       'Healthy - routine'),
('APT-004', 4, 4, '2025-03-22', '14:00:00', 'Follow_up',    'Completed',  'Breathing difficulty', 'COPD exacerbation'),
('APT-005', 5, 1, '2025-03-23', '09:30:00', 'Consultation', 'Confirmed',  'Asthma flare-up',      NULL),
('APT-006', 6, 2, '2025-03-23', '11:00:00', 'Follow_up',    'Pending',    'Joint pain',           NULL),
('APT-007', 7, 3, '2025-03-24', '15:00:00', 'Consultation', 'Cancelled',  'Severe headache',      NULL),
('APT-008', 8, 4, '2025-03-25', '10:00:00', 'Emergency',    'Confirmed',  'Chest tightness',      NULL),
('APT-009', 9, 6, '2025-03-26', '13:00:00', 'Referral',     'Pending',    'Neurological symptoms',NULL),
('APT-010',10, 1, '2025-03-27', '09:00:00', 'Follow_up',    'Confirmed',  'BP and cholesterol',   NULL);

-- ── Medicines ─────────────────────────────────────────────────
INSERT INTO medicines (medicine_code, name, generic_name, category, manufacturer, unit, unit_price, stock_quantity, minimum_stock, expiry_date, batch_number) VALUES
('M001','Metformin 500mg',      'Metformin HCl',         'Antidiabetic',      'Sun Pharma',   'tabs', 0.15, 284, 50,  '2026-12-31','BTH-001'),
('M002','Amlodipine 5mg',       'Amlodipine Besylate',   'Antihypertensive',  'Pfizer',       'tabs', 0.45, 156, 30,  '2026-09-30','BTH-002'),
('M003','Atorvastatin 20mg',    'Atorvastatin Calcium',  'Statin',            'Lipitor',      'tabs', 1.20,  18, 50,  '2026-06-30','BTH-003'),
('M004','Salbutamol Inhaler',   'Albuterol',             'Bronchodilator',    'GSK',          'units',12.50, 42, 20,  '2025-12-31','BTH-004'),
('M005','Ibuprofen 400mg',      'Ibuprofen',             'NSAID',             'Generic',      'tabs', 0.08,   0,100,  '2026-08-31','BTH-005'),
('M006','Omeprazole 20mg',      'Omeprazole',            'PPI',               'Generic',      'tabs', 0.25,   8, 40,  '2026-03-31','BTH-006'),
('M007','Amoxicillin 500mg',    'Amoxicillin',           'Antibiotic',        'Generic',      'caps', 0.35, 195, 50,  '2026-07-31','BTH-007'),
('M008','Pantoprazole 40mg',    'Pantoprazole',          'PPI',               'Protonix',     'tabs', 0.55,   0, 30,  '2025-11-30','BTH-008'),
('M009','Cetirizine 10mg',      'Cetirizine HCl',        'Antihistamine',     'Zyrtec',       'tabs', 0.20, 312, 50,  '2027-01-31','BTH-009'),
('M010','Losartan 50mg',        'Losartan Potassium',    'ARB',               'Cozaar',       'tabs', 0.75,   6, 40,  '2026-05-31','BTH-010'),
('M011','Azithromycin 250mg',   'Azithromycin',          'Antibiotic',        'Zithromax',    'tabs', 1.80,  88, 30,  '2026-10-31','BTH-011'),
('M012','Paracetamol 500mg',    'Acetaminophen',         'Analgesic',         'Generic',      'tabs', 0.05, 520,100,  '2027-03-31','BTH-012'),
('M013','Lisinopril 10mg',      'Lisinopril',            'ACE Inhibitor',     'Generic',      'tabs', 0.30,  74, 40,  '2026-11-30','BTH-013'),
('M014','Insulin Glargine',     'Insulin Glargine',      'Antidiabetic',      'Lantus',       'vials',48.00,  22, 10,  '2025-10-31','BTH-014'),
('M015','Prednisolone 5mg',     'Prednisolone',          'Corticosteroid',    'Generic',      'tabs', 0.40,  65, 30,  '2026-04-30','BTH-015');

-- ── Prescriptions ─────────────────────────────────────────────
INSERT INTO prescriptions (rx_number, patient_id, doctor_id, appointment_id, prescription_date, status) VALUES
('RX-001', 1, 1, 1, '2025-03-22', 'Dispensed'),
('RX-002', 2, 2, 2, '2025-03-22', 'Dispensed'),
('RX-003', 3, 3, 3, '2025-03-22', 'Pending'),
('RX-004', 4, 4, 4, '2025-03-22', 'Dispensed'),
('RX-005', 5, 1, 5, '2025-03-23', 'Pending'),
('RX-006', 6, 2, NULL,'2025-03-20','Cancelled');

INSERT INTO prescription_items (prescription_id, medicine_id, dosage, frequency, duration, quantity, instructions) VALUES
(1, 2,  '5mg',   'Once daily',  '30 days', 30, 'Take in the morning'),
(1, 13, '10mg',  'Once daily',  '30 days', 30, 'Take at bedtime'),
(2, 1,  '500mg', 'Twice daily', '90 days', 60, 'Take with meals'),
(2, 14, '20 units','Once nightly','30 days',1, 'Inject subcutaneously'),
(3, 12, '500mg', 'As needed',   '7 days',  14, 'Max 4 per day'),
(4, 4,  '2 puffs','Every 4-6hr','14 days',  1, 'Use as rescue inhaler');

-- ── Invoices ─────────────────────────────────────────────────
INSERT INTO invoices (invoice_number, patient_id, appointment_id, consultation_fee, pharmacy_charges, total_amount, paid_amount, status, payment_method, invoice_date, paid_at) VALUES
('INV-001', 1, 1, 200.00, 85.00, 285.00, 285.00, 'Paid',    'Card',  '2025-03-22', '2025-03-22 10:30:00'),
('INV-002', 2, 2, 180.00,120.00, 300.00, 300.00, 'Paid',    'Cash',  '2025-03-22', '2025-03-22 11:00:00'),
('INV-003', 3, 3, 150.00, 45.00, 195.00,   0.00, 'Unpaid',  'Cash',  '2025-03-22', NULL),
('INV-004', 4, 4, 190.00,210.00, 400.00, 200.00, 'Partial', 'Card',  '2025-03-22', NULL),
('INV-005', 5, 5, 200.00, 90.00, 290.00, 290.00, 'Paid',    'Online','2025-03-23', '2025-03-23 10:00:00'),
('INV-006', 6, 6, 180.00,  0.00, 180.00,   0.00, 'Unpaid',  'Cash',  '2025-03-23', NULL),
('INV-007', 7, NULL,150.00,55.00, 205.00, 205.00,'Paid',    'Card',  '2025-03-20', '2025-03-20 15:00:00'),
('INV-008', 9, NULL,220.00,  0.00, 220.00,  0.00,'Unpaid',  'Insurance','2025-03-21',NULL);

-- ── Stock Logs ────────────────────────────────────────────────
INSERT INTO stock_logs (medicine_id, change_type, quantity_change, quantity_after, reference, notes, created_by) VALUES
(1, 'IN',  300, 284, 'PO-001', 'Initial stock', 1),
(5, 'OUT', -100,  0, 'RX-002', 'Dispensed',      8),
(6, 'IN',   50,   8, 'PO-002', 'Partial delivery',1),
(3, 'OUT', -32,  18, 'RX-001', 'Dispensed',      8);

-- ── Additional Users for All Roles (password: Admin@123) ─────
INSERT IGNORE INTO users (username, password, email, full_name, role) VALUES
('receptionist', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBaIW4Tje8aWey', 'reception@medcore.com', 'Sara Reception',   'RECEPTIONIST'),
('pharmacist',   '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBaIW4Tje8aWey', 'pharma@medcore.com',    'Mike Pharmacist',  'PHARMACIST'),
('billing',      '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBaIW4Tje8aWey', 'billing@medcore.com',   'Tom Billing',      'BILLING_STAFF'),
('lab',          '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBaIW4Tje8aWey', 'lab@medcore.com',       'Lisa Lab',         'LAB_STAFF');

-- ── Sample Lab Tests ─────────────────────────────────────────
INSERT INTO lab_tests (patient_id, doctor_id, test_type, priority, status, request_date, result_date, result, notes) VALUES
(1, 1, 'CBC',             'Normal', 'COMPLETED', '2025-03-20', '2025-03-21', 'WBC: 7.2 k/uL (Normal)\nRBC: 4.8 M/uL (Normal)\nHgb: 14.2 g/dL (Normal)\nHct: 42.1% (Normal)\nPlt: 210 k/uL (Normal)', 'All values within normal range'),
(2, 2, 'Blood Sugar',     'Normal', 'COMPLETED', '2025-03-21', '2025-03-21', 'Fasting glucose: 142 mg/dL (High)\nHbA1c: 7.8% (Elevated)', 'Patient diabetic - adjust medication'),
(3, 3, 'LFT',            'Normal', 'REQUESTED', '2025-03-24', NULL, NULL, 'Routine liver function check'),
(5, 1, 'Thyroid Profile', 'Normal', 'IN_PROGRESS','2025-03-22',NULL, NULL, 'Check TSH, T3, T4'),
(7, 3, 'MRI',            'Urgent', 'REQUESTED', '2025-03-24', NULL, NULL, 'Suspected migraine-related lesion'),
(9, 6, 'CT Scan',        'STAT',   'REQUESTED', '2025-03-24', NULL, NULL, 'Neurological symptoms evaluation'),
(10,1, 'Lipid Profile',  'Normal', 'COMPLETED', '2025-03-18', '2025-03-19', 'Total Cholesterol: 215 mg/dL (Borderline)\nLDL: 138 mg/dL (High)\nHDL: 45 mg/dL (Normal)\nTriglycerides: 162 mg/dL (Normal)', 'Recommend statin therapy');
