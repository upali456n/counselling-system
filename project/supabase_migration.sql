/*
  # NBKR Institute Counseling System - Complete Database Schema

  ## Instructions
  Apply this migration to your Supabase database through the SQL Editor in the Supabase Dashboard.

  ## Tables Created
  1. user_roles - User accounts with role-based access
  2. branches - Department/Branch information
  3. students - Complete student records
  4. counsellor_assignment - Counselor-student mappings
  5. counselling_sessions - Counseling meeting records
  6. academic_performance - Subject-wise marks
  7. extracurricular_activities - Certificates and events
  8. attendance_records - Monthly attendance
  9. low_attendance_letters - Explanation letters with approval workflow
  10. year_transition_log - Academic year transition history
  11. upload_logs - Data upload tracking
*/

-- Create custom types
CREATE TYPE user_role_type AS ENUM ('admin', 'director', 'principal', 'hod', 'incharge', 'counsellor', 'student');
CREATE TYPE student_status_type AS ENUM ('active', 'passed_out', 'dropped');
CREATE TYPE transport_mode_type AS ENUM ('bus', 'hostel', 'day_scholar');
CREATE TYPE approval_status_type AS ENUM ('pending', 'counsellor_approved', 'incharge_approved', 'hod_approved', 'director_approved', 'rejected');

-- Table 1: user_roles
CREATE TABLE IF NOT EXISTS user_roles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  role user_role_type NOT NULL,
  name text NOT NULL,
  faculty_id text,
  student_id text,
  branch text,
  section text,
  designation text,
  created_at timestamptz DEFAULT now()
);

-- Table 2: branches
CREATE TABLE IF NOT EXISTS branches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  name text NOT NULL,
  hod_id uuid REFERENCES user_roles(id),
  total_sections int DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

-- Table 3: students
CREATE TABLE IF NOT EXISTS students (
  student_id text PRIMARY KEY,
  reg_no text UNIQUE NOT NULL,
  name text NOT NULL,
  branch text NOT NULL,
  section text NOT NULL,
  batch text NOT NULL,
  admission_year int NOT NULL,
  current_year int NOT NULL DEFAULT 1,
  current_sem int NOT NULL DEFAULT 1,
  status student_status_type DEFAULT 'active',
  contact_number text,
  parent_name text,
  parent_contact text,
  address text,
  transport_mode transport_mode_type,
  bus_number text,
  bus_route text,
  hostel_name text,
  room_number text,
  roommates text,
  user_id uuid REFERENCES user_roles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Table 4: counsellor_assignment
CREATE TABLE IF NOT EXISTS counsellor_assignment (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id text NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
  academic_year text NOT NULL,
  sem int NOT NULL,
  counsellor_id uuid REFERENCES user_roles(id),
  counsellor_name text,
  incharge_id uuid REFERENCES user_roles(id),
  incharge_name text,
  hod_id uuid REFERENCES user_roles(id),
  hod_name text,
  uploaded_by uuid REFERENCES user_roles(id),
  upload_date timestamptz DEFAULT now(),
  UNIQUE(student_id, academic_year, sem)
);

-- Table 5: counselling_sessions
CREATE TABLE IF NOT EXISTS counselling_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id text NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
  academic_year text NOT NULL,
  sem int NOT NULL,
  session_no int NOT NULL CHECK (session_no IN (1, 2, 3)),
  date_of_counselling date NOT NULL,
  attendance_percentage numeric(5,2),
  performance_summary text,
  behavioral_observations text,
  strengths text,
  weaknesses text,
  action_plan text,
  counsellor_remarks text,
  hod_remarks text,
  principal_remarks text,
  counsellor_signature boolean DEFAULT false,
  student_signature boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(student_id, academic_year, sem, session_no)
);

-- Table 6: academic_performance
CREATE TABLE IF NOT EXISTS academic_performance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id text NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
  academic_year text NOT NULL,
  sem int NOT NULL,
  subject_name text NOT NULL,
  mid1_marks int,
  mid2_marks int,
  endsem_marks int,
  total int,
  result text,
  remarks text,
  created_at timestamptz DEFAULT now()
);

-- Table 7: extracurricular_activities
CREATE TABLE IF NOT EXISTS extracurricular_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id text NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
  academic_year text NOT NULL,
  activity_type text NOT NULL,
  activity_name text NOT NULL,
  date date,
  description text,
  certificate_url text,
  created_at timestamptz DEFAULT now()
);

-- Table 8: attendance_records
CREATE TABLE IF NOT EXISTS attendance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id text NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
  academic_year text NOT NULL,
  sem int NOT NULL,
  month text NOT NULL,
  attendance_percentage numeric(5,2) NOT NULL,
  remarks text,
  created_at timestamptz DEFAULT now()
);

-- Table 9: low_attendance_letters
CREATE TABLE IF NOT EXISTS low_attendance_letters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id text NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
  academic_year text NOT NULL,
  sem int NOT NULL,
  session_id uuid REFERENCES counselling_sessions(id),
  attendance_percentage numeric(5,2) NOT NULL,
  explanation_letter text NOT NULL,
  status approval_status_type DEFAULT 'pending',
  submitted_at timestamptz DEFAULT now(),
  counsellor_approved_at timestamptz,
  counsellor_approved_by uuid REFERENCES user_roles(id),
  counsellor_comments text,
  incharge_approved_at timestamptz,
  incharge_approved_by uuid REFERENCES user_roles(id),
  incharge_comments text,
  hod_approved_at timestamptz,
  hod_approved_by uuid REFERENCES user_roles(id),
  hod_comments text,
  director_approved_at timestamptz,
  director_approved_by uuid REFERENCES user_roles(id),
  director_comments text,
  rejection_reason text,
  rejected_by uuid REFERENCES user_roles(id),
  rejected_at timestamptz
);

-- Table 10: year_transition_log
CREATE TABLE IF NOT EXISTS year_transition_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_academic_year text NOT NULL,
  to_academic_year text NOT NULL,
  transition_date timestamptz DEFAULT now(),
  performed_by uuid REFERENCES user_roles(id),
  students_promoted int,
  students_passed_out int,
  notes text
);

-- Table 11: upload_logs
CREATE TABLE IF NOT EXISTS upload_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  academic_year text NOT NULL,
  upload_type text NOT NULL,
  file_name text,
  uploaded_by uuid REFERENCES user_roles(id),
  records_count int,
  upload_time timestamptz DEFAULT now(),
  status text DEFAULT 'success'
);

-- Enable RLS on all tables
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE counsellor_assignment ENABLE ROW LEVEL SECURITY;
ALTER TABLE counselling_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE academic_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE extracurricular_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE low_attendance_letters ENABLE ROW LEVEL SECURITY;
ALTER TABLE year_transition_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE upload_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_roles
CREATE POLICY "Users can view own profile"
  ON user_roles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Admins can view all users"
  ON user_roles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE id = auth.uid() AND role IN ('admin', 'director', 'principal')
    )
  );

CREATE POLICY "Admin can insert users"
  ON user_roles FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for students
CREATE POLICY "Students can view own data"
  ON students FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Counsellors can view assigned students"
  ON students FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM counsellor_assignment ca
      WHERE ca.student_id = students.student_id
      AND ca.counsellor_id = auth.uid()
    )
  );

CREATE POLICY "Incharge can view section students"
  ON students FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE id = auth.uid()
      AND role = 'incharge'
      AND branch = students.branch
    )
  );

CREATE POLICY "HOD can view department students"
  ON students FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE id = auth.uid()
      AND role = 'hod'
      AND branch = students.branch
    )
  );

CREATE POLICY "Director and Principal can view all students"
  ON students FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE id = auth.uid()
      AND role IN ('director', 'principal', 'admin')
    )
  );

CREATE POLICY "Admin can manage students"
  ON students FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for counselling_sessions
CREATE POLICY "Students can view own sessions"
  ON counselling_sessions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM students
      WHERE students.student_id = counselling_sessions.student_id
      AND students.user_id = auth.uid()
    )
  );

CREATE POLICY "Students can sign sessions"
  ON counselling_sessions FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM students
      WHERE students.student_id = counselling_sessions.student_id
      AND students.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM students
      WHERE students.student_id = counselling_sessions.student_id
      AND students.user_id = auth.uid()
    )
  );

CREATE POLICY "Counsellors can manage sessions"
  ON counselling_sessions FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM counsellor_assignment
      WHERE counsellor_assignment.student_id = counselling_sessions.student_id
      AND counsellor_assignment.counsellor_id = auth.uid()
    )
  );

CREATE POLICY "Staff can view sessions in scope"
  ON counselling_sessions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM students s
      JOIN user_roles ur ON ur.id = auth.uid()
      WHERE s.student_id = counselling_sessions.student_id
      AND (
        (ur.role = 'incharge' AND ur.branch = s.branch) OR
        (ur.role = 'hod' AND ur.branch = s.branch) OR
        (ur.role IN ('director', 'principal', 'admin'))
      )
    )
  );

-- RLS Policies for low_attendance_letters
CREATE POLICY "Students can submit letters"
  ON low_attendance_letters FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM students
      WHERE students.student_id = low_attendance_letters.student_id
      AND students.user_id = auth.uid()
    )
  );

CREATE POLICY "Students can view own letters"
  ON low_attendance_letters FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM students
      WHERE students.student_id = low_attendance_letters.student_id
      AND students.user_id = auth.uid()
    )
  );

CREATE POLICY "Counsellors can view and approve letters"
  ON low_attendance_letters FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM counsellor_assignment ca
      WHERE ca.student_id = low_attendance_letters.student_id
      AND ca.counsellor_id = auth.uid()
    )
  );

CREATE POLICY "Incharge can view and approve section letters"
  ON low_attendance_letters FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM students s
      JOIN user_roles ur ON ur.id = auth.uid()
      WHERE s.student_id = low_attendance_letters.student_id
      AND ur.role = 'incharge'
      AND ur.branch = s.branch
    )
  );

CREATE POLICY "HOD can view and approve department letters"
  ON low_attendance_letters FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM students s
      JOIN user_roles ur ON ur.id = auth.uid()
      WHERE s.student_id = low_attendance_letters.student_id
      AND ur.role = 'hod'
      AND ur.branch = s.branch
    )
  );

CREATE POLICY "Director can view and approve all letters"
  ON low_attendance_letters FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE id = auth.uid()
      AND role IN ('director', 'principal', 'admin')
    )
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_students_branch_section ON students(branch, section);
CREATE INDEX IF NOT EXISTS idx_students_status ON students(status);
CREATE INDEX IF NOT EXISTS idx_students_user_id ON students(user_id);
CREATE INDEX IF NOT EXISTS idx_counsellor_assignment_student ON counsellor_assignment(student_id, academic_year);
CREATE INDEX IF NOT EXISTS idx_counsellor_assignment_counsellor ON counsellor_assignment(counsellor_id);
CREATE INDEX IF NOT EXISTS idx_counselling_sessions_student ON counselling_sessions(student_id, academic_year, sem);
CREATE INDEX IF NOT EXISTS idx_academic_performance_student ON academic_performance(student_id, academic_year, sem);
CREATE INDEX IF NOT EXISTS idx_low_attendance_letters_status ON low_attendance_letters(status);
CREATE INDEX IF NOT EXISTS idx_low_attendance_letters_student ON low_attendance_letters(student_id);

-- Insert default branches
INSERT INTO branches (code, name, total_sections) VALUES
  ('CSE', 'Computer Science and Engineering', 3),
  ('CSE-AIML', 'CSE - Artificial Intelligence and Machine Learning', 2),
  ('CSE-DS', 'CSE - Data Science', 2),
  ('AIDS', 'Artificial Intelligence and Data Science', 2),
  ('IT', 'Information Technology', 2),
  ('EEE', 'Electrical and Electronics Engineering', 2),
  ('ECE', 'Electronics and Communication Engineering', 2),
  ('MECH', 'Mechanical Engineering', 2),
  ('CIVIL', 'Civil Engineering', 2),
  ('SH', 'Science and Humanities', 1)
ON CONFLICT (code) DO NOTHING;
