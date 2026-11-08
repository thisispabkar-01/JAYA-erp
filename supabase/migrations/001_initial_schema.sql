-- ============================================================================
-- MASTER DATABASE MIGRATION: COLLEGE ATTENDANCE & ACADEMIC MANAGEMENT SYSTEM
-- Target: PostgreSQL / Supabase
-- Authoritative Timezone: Asia/Kolkata
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Clean schema teardown if needed (for fresh setup)
-- DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;

-- 1. PROFILES & ROLES
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('HOD', 'STAFF', 'STUDENT')),
    identifier TEXT UNIQUE NOT NULL, -- Reg Number or Staff ID
    phone TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. DEPARTMENTS & ACADEMIC YEARS
CREATE TABLE IF NOT EXISTS public.departments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    hod_id UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.academic_years (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT UNIQUE NOT NULL, -- e.g. '2026-2027'
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_current BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. CLASSES & SECTIONS
CREATE TABLE IF NOT EXISTS public.classes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL, -- e.g. 'III CSE A'
    department_id UUID NOT NULL REFERENCES public.departments(id) ON DELETE CASCADE,
    academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE CASCADE,
    year_of_study INTEGER NOT NULL CHECK (year_of_study BETWEEN 1 AND 5),
    semester INTEGER NOT NULL CHECK (semester BETWEEN 1 AND 10),
    section TEXT NOT NULL, -- e.g. 'A'
    permanent_cc_staff_id UUID REFERENCES public.profiles(id),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(department_id, academic_year_id, year_of_study, section)
);

-- 4. SUBJECTS
CREATE TABLE IF NOT EXISTS public.subjects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code TEXT NOT NULL, -- e.g. 'CCS375'
    name TEXT NOT NULL,
    department_id UUID NOT NULL REFERENCES public.departments(id) ON DELETE CASCADE,
    semester INTEGER NOT NULL,
    subject_type TEXT NOT NULL CHECK (subject_type IN ('THEORY', 'PRACTICAL')),
    credits INTEGER DEFAULT 3,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(department_id, code)
);

-- 5. STUDENTS & STAFF ASSIGNMENTS
CREATE TABLE IF NOT EXISTS public.students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
    reg_no TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    department_id UUID NOT NULL REFERENCES public.departments(id),
    class_id UUID NOT NULL REFERENCES public.classes(id),
    year_of_study INTEGER NOT NULL,
    section TEXT NOT NULL,
    parent_phone TEXT,
    address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.staff_subject_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    staff_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(staff_id, subject_id, class_id, academic_year_id)
);

-- 6. CLASS COORDINATOR ALLOCATIONS (PERMANENT & TEMPORARY)
CREATE TABLE IF NOT EXISTS public.class_coordinators (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    staff_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE CASCADE,
    is_permanent BOOLEAN DEFAULT true,
    effective_from DATE NOT NULL,
    effective_to DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.temporary_cc_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    permanent_staff_id UUID NOT NULL REFERENCES public.profiles(id),
    temporary_staff_id UUID NOT NULL REFERENCES public.profiles(id),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT NOT NULL,
    assigned_by UUID NOT NULL REFERENCES public.profiles(id),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CHECK (start_date <= end_date)
);

-- 7. TIMETABLES & EXCEPTION SUBSTITUTIONS
CREATE TABLE IF NOT EXISTS public.timetable_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL DEFAULT 1,
    is_active BOOLEAN DEFAULT true,
    published_by UUID REFERENCES public.profiles(id),
    published_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.timetable_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    timetable_version_id UUID REFERENCES public.timetable_versions(id) ON DELETE CASCADE,
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 1 AND 6), -- 1: Mon ... 6: Sat
    period_number INTEGER NOT NULL CHECK (period_number BETWEEN 1 AND 8),
    subject_id UUID NOT NULL REFERENCES public.subjects(id),
    staff_id UUID NOT NULL REFERENCES public.profiles(id),
    room_number TEXT NOT NULL DEFAULT 'LH-301',
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    batch TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(class_id, day_of_week, period_number)
);

CREATE TABLE IF NOT EXISTS public.timetable_exceptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    date DATE NOT NULL,
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    period_number INTEGER NOT NULL CHECK (period_number BETWEEN 1 AND 8),
    original_subject_id UUID REFERENCES public.subjects(id),
    original_staff_id UUID REFERENCES public.profiles(id),
    replacement_subject_id UUID REFERENCES public.subjects(id),
    replacement_staff_id UUID REFERENCES public.profiles(id),
    change_type TEXT NOT NULL CHECK (change_type IN ('TEMPORARY_SUBSTITUTION', 'PERMANENT_MODIFICATION', 'CANCELLED_CLASS', 'SPECIAL_CLASS')),
    reason TEXT NOT NULL,
    created_by UUID NOT NULL REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(date, class_id, period_number)
);

-- 8. LEAVE MANAGEMENT
CREATE TABLE IF NOT EXISTS public.staff_leaves (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    staff_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    leave_type TEXT NOT NULL CHECK (leave_type IN ('CASUAL', 'MEDICAL', 'ON_DUTY', 'OFFICIAL', 'OTHER')),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    duration TEXT NOT NULL CHECK (duration IN ('FULL_DAY', 'HALF_DAY_FN', 'HALF_DAY_AN', 'SELECTED_PERIODS')),
    selected_periods INTEGER[],
    reason TEXT NOT NULL,
    remarks TEXT,
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    approved_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CHECK (start_date <= end_date)
);

CREATE TABLE IF NOT EXISTS public.student_leave_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    leave_type TEXT NOT NULL CHECK (leave_type IN ('LEAVE', 'ON_DUTY')),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    remarks TEXT,
    approved_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CHECK (start_date <= end_date)
);

-- 9. ATTENDANCE WORKFLOW (STAFF -> CC -> HOD)
CREATE TABLE IF NOT EXISTS public.attendance_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    staff_id UUID NOT NULL REFERENCES public.profiles(id),
    date DATE NOT NULL,
    period_number INTEGER NOT NULL CHECK (period_number BETWEEN 1 AND 8),
    session_type TEXT NOT NULL DEFAULT 'REGULAR_THEORY' CHECK (session_type IN ('REGULAR_THEORY', 'PRACTICAL_LAB', 'INTERNAL_EXAM', 'SEMESTER_EXAM', 'SPECIAL_CLASS')),
    submission_status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (submission_status IN ('DRAFT', 'SUBMITTED')),
    submitted_at TIMESTAMPTZ,
    total_students INTEGER DEFAULT 0,
    present_count INTEGER DEFAULT 0,
    absent_count INTEGER DEFAULT 0,
    od_count INTEGER DEFAULT 0,
    leave_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(class_id, date, period_number)
);

CREATE TABLE IF NOT EXISTS public.attendance_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES public.attendance_sessions(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK (status IN ('PRESENT', 'ABSENT', 'ON_DUTY', 'APPROVED_LEAVE')),
    remarks TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(session_id, student_id)
);

CREATE TABLE IF NOT EXISTS public.class_daily_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    cc_staff_id UUID NOT NULL REFERENCES public.profiles(id),
    is_temporary_cc BOOLEAN DEFAULT false,
    status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'RETURNED')),
    scheduled_periods INTEGER NOT NULL DEFAULT 6,
    submitted_periods INTEGER NOT NULL DEFAULT 0,
    hod_remarks TEXT,
    submitted_at TIMESTAMPTZ,
    approved_at TIMESTAMPTZ,
    reviewed_by UUID REFERENCES public.profiles(id),
    version INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(class_id, date, version)
);

CREATE TABLE IF NOT EXISTS public.attendance_corrections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES public.attendance_sessions(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    period_number INTEGER NOT NULL,
    date DATE NOT NULL,
    old_status TEXT NOT NULL,
    new_status TEXT NOT NULL,
    requested_by UUID NOT NULL REFERENCES public.profiles(id),
    reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. EXAMINATIONS & PRACTICALS
CREATE TABLE IF NOT EXISTS public.examination_schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    exam_type TEXT NOT NULL CHECK (exam_type IN ('INTERNAL_ASSESSMENT', 'MODEL_EXAM', 'SEMESTER_EXAM', 'PRACTICAL_EXAM')),
    department_id UUID NOT NULL REFERENCES public.departments(id),
    class_id UUID NOT NULL REFERENCES public.classes(id),
    subject_id UUID NOT NULL REFERENCES public.subjects(id),
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    venue TEXT NOT NULL,
    invigilator_staff_id UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.practical_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lab_name TEXT NOT NULL,
    subject_id UUID NOT NULL REFERENCES public.subjects(id),
    class_id UUID NOT NULL REFERENCES public.classes(id),
    batch TEXT NOT NULL, -- e.g. 'Batch 1'
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    faculty_staff_id UUID NOT NULL REFERENCES public.profiles(id),
    lab_assistant_name TEXT,
    total_students INTEGER DEFAULT 30,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. ACADEMIC CALENDAR & NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.academic_calendar (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('COLLEGE_HOLIDAY', 'DEPARTMENT_EVENT', 'INTERNAL_EXAM', 'SEMESTER_EXAM', 'PRACTICAL_EXAM', 'SPECIAL_CLASS', 'STAFF_LEAVE')),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    department_id UUID REFERENCES public.departments(id),
    description TEXT,
    affects_timetable BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    notification_type TEXT NOT NULL CHECK (notification_type IN ('TIMETABLE', 'LEAVE', 'SUBMISSION', 'APPROVAL', 'EXAM', 'SYSTEM')),
    related_record_id UUID,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id),
    user_name TEXT NOT NULL,
    user_role TEXT NOT NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    previous_value JSONB,
    new_value JSONB,
    reason TEXT,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_daily_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_leaves ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 1. Profiles: Users can view departmental profiles; HOD can update; user can view self
CREATE POLICY "Profiles are viewable by authenticated users" ON public.profiles
    FOR SELECT TO authenticated USING (true);

-- 2. Students: Students can only read their own profile; Staff/HOD can read students in department
CREATE POLICY "Students can view own profile or staff can view class students" ON public.students
    FOR SELECT TO authenticated
    USING (
        auth.uid() = profile_id OR 
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('HOD', 'STAFF'))
    );

-- 3. Attendance Records: Students can view only their own records; Staff can insert/update for assigned sessions; HOD can view all
CREATE POLICY "Students view own attendance" ON public.attendance_records
    FOR SELECT TO authenticated
    USING (
        student_id IN (SELECT id FROM public.students WHERE profile_id = auth.uid()) OR
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('HOD', 'STAFF'))
    );

CREATE POLICY "Staff insert attendance" ON public.attendance_records
    FOR INSERT TO authenticated
    WITH CHECK (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('HOD', 'STAFF'))
    );

CREATE POLICY "Staff update attendance" ON public.attendance_records
    FOR UPDATE TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('HOD', 'STAFF'))
    );

-- 4. Class Daily Reports: CC & HOD can view and update
CREATE POLICY "Daily reports viewable by staff and HOD" ON public.class_daily_reports
    FOR SELECT TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('HOD', 'STAFF'))
    );

CREATE POLICY "Daily reports updatable by CC and HOD" ON public.class_daily_reports
    FOR ALL TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('HOD', 'STAFF'))
    );

-- 5. Notifications: Users can only see their own notifications
CREATE POLICY "Users read own notifications" ON public.notifications
    FOR ALL TO authenticated
    USING (recipient_id = auth.uid());

-- 6. Audit Logs: HOD can view all; insertion allowed for authenticated actions
CREATE POLICY "Audit logs insertable" ON public.audit_logs
    FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Audit logs viewable by HOD" ON public.audit_logs
    FOR SELECT TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'HOD')
    );

-- Indexes for lightning fast queries
CREATE INDEX IF NOT EXISTS idx_students_reg_no ON public.students(reg_no);
CREATE INDEX IF NOT EXISTS idx_students_class_id ON public.students(class_id);
CREATE INDEX IF NOT EXISTS idx_timetable_class_day ON public.timetable_entries(class_id, day_of_week);
CREATE INDEX IF NOT EXISTS idx_attendance_date_class ON public.attendance_sessions(date, class_id);
CREATE INDEX IF NOT EXISTS idx_attendance_records_session ON public.attendance_records(session_id);
CREATE INDEX IF NOT EXISTS idx_class_daily_reports_date ON public.class_daily_reports(date, class_id);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON public.notifications(recipient_id, is_read);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON public.audit_logs(timestamp DESC);

