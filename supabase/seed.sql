-- ============================================================================
-- MASTER DATABASE SEED: COLLEGE ATTENDANCE & ACADEMIC MANAGEMENT SYSTEM
-- Preloaded with Jaya Engineering College CSE Department Data
-- ============================================================================

-- 1. Profiles
INSERT INTO public.profiles (id, email, full_name, role, identifier, phone) VALUES
('00000000-0000-0000-0000-000000000001', 'hod_cse@college.edu', 'Dr. K. Ramesh', 'HOD', 'HOD001', '9840123456'),
('00000000-0000-0000-0000-000000000002', 'cse_fac1@college.edu', 'Prof. S. Karthikeyan', 'STAFF', 'STAFF001', '9840112233'),
('00000000-0000-0000-0000-000000000003', 'staff_dbms@college.edu', 'Dr. P. Priya', 'STAFF', 'STAFF002', '9840223344'),
('00000000-0000-0000-0000-000000000004', 'staff_os@college.edu', 'Prof. M. Suresh', 'STAFF', 'STAFF003', '9840334455'),
('00000000-0000-0000-0000-000000000005', 'staff_cn@college.edu', 'Prof. A. Divya', 'STAFF', 'STAFF004', '9840445566'),
('00000000-0000-0000-0000-000000000006', 'staff_lab@college.edu', 'Prof. V. Anitha', 'STAFF', 'STAFF005', '9840556677'),
('00000000-0000-0000-0000-000000000010', 'karthfire@gmail.com', 'KARTHICK J', 'STUDENT', '110824104031', '9840998877')
ON CONFLICT (email) DO NOTHING;

-- 2. Department & Academic Year
INSERT INTO public.departments (id, code, name, hod_id) VALUES
('11111111-1111-1111-1111-111111111111', 'CSE', 'Computer Science and Engineering', '00000000-0000-0000-0000-000000000001')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.academic_years (id, name, start_date, end_date, is_current) VALUES
('22222222-2222-2222-2222-222222222222', '2026-2027', '2026-06-15', '2027-05-30', true)
ON CONFLICT (name) DO NOTHING;

-- 3. Classes
INSERT INTO public.classes (id, name, department_id, academic_year_id, year_of_study, semester, section, permanent_cc_staff_id, is_active) VALUES
('33333333-3333-3333-3333-333333333331', 'III CSE A', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 3, 5, 'A', '00000000-0000-0000-0000-000000000002', true),
('33333333-3333-3333-3333-333333333332', 'III CSE B', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 3, 5, 'B', '00000000-0000-0000-0000-000000000003', true)
ON CONFLICT (department_id, academic_year_id, year_of_study, section) DO NOTHING;

-- 4. Subjects
INSERT INTO public.subjects (id, code, name, department_id, semester, subject_type, credits) VALUES
('44444444-4444-4444-4444-444444444441', 'CCS375', 'Compiler Design', '11111111-1111-1111-1111-111111111111', 5, 'THEORY', 4),
('44444444-4444-4444-4444-444444444442', 'CB3491', 'Cryptography and Cyber Security', '11111111-1111-1111-1111-111111111111', 5, 'THEORY', 3),
('44444444-4444-4444-4444-444444444443', 'CS3591', 'Computer Networks', '11111111-1111-1111-1111-111111111111', 5, 'THEORY', 4),
('44444444-4444-4444-4444-444444444444', 'CS3551', 'Distributed Computing', '11111111-1111-1111-1111-111111111111', 5, 'THEORY', 3),
('44444444-4444-4444-4444-444444444445', 'CS3492', 'Database Management Systems', '11111111-1111-1111-1111-111111111111', 5, 'THEORY', 3),
('44444444-4444-4444-4444-444444444446', 'CCS345', 'Ethics and AI Laboratory', '11111111-1111-1111-1111-111111111111', 5, 'PRACTICAL', 2)
ON CONFLICT (department_id, code) DO NOTHING;

-- 5. Student Record for testing
INSERT INTO public.students (id, profile_id, reg_no, name, department_id, class_id, year_of_study, section) VALUES
('55555555-5555-5555-5555-555555555551', '00000000-0000-0000-0000-000000000010', '110824104031', 'KARTHICK J', '11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333331', 3, 'A')
ON CONFLICT (reg_no) DO NOTHING;

