# 🎓 College Attendance & Academic Management System (ERP)
**Jaya Engineering College — Department of Computer Science & Engineering**

A complete, production-ready, responsive academic ERP web application for managing college attendance, timetable allocation, staff activities, class coordination, academic calendars, leave management, examinations, and departmental administration.

Built following the core authoritative workflow:
$$\text{Subject Staff} \longrightarrow \text{Class Coordinator (CC)} \longrightarrow \text{Head of Department (HOD)}$$

---

## ⚡ Technology Stack

- **Frontend Framework**: React 19 + TypeScript + Vite
- **Styling & UI**: Tailwind CSS v4, Lucide React icons, shadcn/ui design patterns
- **Routing**: React Router v7 with protected role-based routes
- **State & Server State**: TanStack Query + React Context + LocalStorage / IndexedDB resilient synchronization
- **Analytics & Charts**: Recharts (Class-wise comparison, period submission trends)
- **Document Generation**: SheetJS (`xlsx`) for Excel import/export + `jsPDF` / `jspdf-autotable` for printable institutional reports
- **Backend & Database**: Supabase (PostgreSQL, Row Level Security, Supabase Auth, Realtime)
- **Institutional Timezone**: `Asia/Kolkata` (IST)

---

## 👥 Pre-Configured Personas & Evaluation Credentials

You can use the **1-Click Persona Switcher** on the login page or in the top navigation bar to instantaneously test any of the 4 roles:

| Role | Name | Identifier / Email | Credentials | Assigned Responsibilities |
| :--- | :--- | :--- | :--- | :--- |
| **HOD** | Dr. K. Ramesh | `HOD001` / `hod_cse@college.edu` | `password123` | Department Admin, Timetable Master, Leave Approver, CC Approver |
| **Class Coordinator (CC)** | Prof. S. Karthikeyan | `STAFF001` / `cse_fac1@college.edu` | `password123` | Permanent CC of **III CSE A**, Subject Staff for Compiler Design |
| **Subject Faculty** | Dr. P. Priya | `STAFF002` / `staff_dbms@college.edu` | `password123` | Subject Teacher for DBMS & Cryptography, Substitute CC candidate |
| **Student** | KARTHICK J | `110824104031` / `karthfire@gmail.com` | `password123` | Enrolled Student in **III CSE A** (Real dataset from college Excel) |

---

## 🏗️ Architectural Core Modules & Implemented Features

### 1. Subject Staff Period-Wise Marking (`/staff/attendance`)
- Period-wise register (Periods 1 to 6)
- Status toggles: **Present (P)**, **Absent (A)**, **On Duty (OD)**, **Approved Leave (L)**
- Bulk "Mark All Present" shortcut
- Live Present / Absent / OD counters
- Immutable snapshot submission: Once submitted, locks the period register and immediately dispatches a real-time notification to the assigned Class Coordinator.

### 2. Class Coordinator Consolidation (`/cc/consolidation`)
- Live monitor of all 6 periods
- **Missing Staff Detection Engine**: Does *not* silently mark missing periods as absent. Highlights the exact period and responsible faculty member awaiting submission.
- Student-wise consolidation matrix ($P_1$ through $P_6$)
- Single-click report submission to the Head of Department.
- Export consolidated daily attendance sheet to Excel and PDF.

### 3. HOD Approval Desk (`/hod/submissions`)
- Department-wide review of all classes
- Inspect period submissions and consolidated student register
- **Approve**: Locks the official attendance version and notifies the CC.
- **Return for Correction**: Adds mandatory correction remarks, returns to CC, triggers notification, and maintains version history.

### 4. Master Timetable & Conflict Engine (`/hod/timetable`)
- Interactive weekly grid (Monday to Friday, Periods 1 to 6)
- Click-to-edit cell modal
- **Conflict Checker**: Validates that replacement faculty is not already teaching another class at that time slot and is not on approved leave.
- **Exceptions Model**: Stores one-day substitutions in `timetable_exceptions` without overwriting the permanent weekly master timetable.

### 5. Staff Leave Management & Timetable Impact (`/hod/leaves`)
- Faculty applies for leave with date range, leave type, and duration.
- HOD approves or rejects with remarks.
- **Automatic Timetable Integration**: When approved, automatically scans the master timetable, detects all affected teaching slots, and flags them for substitute allocation.

### 6. Temporary Class Coordinator Allocation (`/hod/cc-allocation`)
- Allows HOD to delegate CC authority when the regular CC is on leave.
- Date-range specific with automatic expiration.
- Permanent CC assignment remains intact in the departmental hierarchy.

### 7. Examinations & Practical Laboratory Management (`/hod/examinations`, `/hod/practicals`)
- CAT-1, CAT-2, Model, and Semester exams with hall venues and invigilator allocation.
- Laboratory batches (e.g. Batch 1: Roll 1-30, Batch 2: Roll 31-60) with designated lab assistants.
- Practical and exam attendance tracked independently from theory periods.

### 8. Student Portal (`/student/dashboard`)
- Overall compliance percentage calculation ($88.5\%$)
- Course-by-course attended vs. conducted breakdown
- Daily schedule and hall ticket eligibility warning if $< 75\%$
- Submit On-Duty (OD) and leave requests with approval status tracking.

---

## 🗄️ Database Architecture & Migrations

PostgreSQL database migrations and schema definitions are stored in:
- `supabase/migrations/001_initial_schema.sql`
  - Normalized tables: `profiles`, `departments`, `academic_years`, `classes`, `subjects`, `students`, `staff_subject_assignments`, `class_coordinators`, `temporary_cc_assignments`, `timetable_versions`, `timetable_entries`, `timetable_exceptions`, `staff_leaves`, `student_leave_requests`, `attendance_sessions`, `attendance_records`, `class_daily_reports`, `examination_schedules`, `practical_sessions`, `notifications`, `audit_logs`.
  - Row Level Security (RLS) policies protecting student, staff, and HOD records.
  - Foreign keys, check constraints, and high-performance indexes.
- `supabase/seed.sql`
  - Preloaded with real student and faculty data extracted from the institutional Excel spreadsheets.

---

## 🚀 Local Development Setup

1. **Clone or Navigate to project directory**:
   ```bash
   cd "c:\Users\karthick\Desktop\final erp"
   ```

2. **Environment Variables**:
   Verify `.env`:
   ```env
   VITE_SUPABASE_URL=https://ijlkfjssfvjvjogdqqva.supabase.co
   VITE_SUPABASE_ANON_KEY=sb_publishable_IwndmVmTMHgFPpgheUnugw_Vw2oeJvK
   VITE_COLLEGE_NAME="Jaya Engineering College"
   VITE_COLLEGE_TIMEZONE="Asia/Kolkata"
   ```

3. **Install Dependencies**:
   ```bash
   npm install
   ```

4. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

5. **Build for Production**:
   ```bash
   npm run build
   ```

