import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserRole = 'admin' | 'director' | 'principal' | 'hod' | 'incharge' | 'counsellor' | 'student';
export type StudentStatus = 'active' | 'passed_out' | 'dropped';
export type TransportMode = 'bus' | 'hostel' | 'day_scholar';
export type ApprovalStatus = 'pending' | 'counsellor_approved' | 'incharge_approved' | 'hod_approved' | 'director_approved' | 'rejected';

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  faculty_id?: string;
  student_id?: string;
  branch?: string;
  section?: string;
  designation?: string;
}

export interface Student {
  student_id: string;
  reg_no: string;
  name: string;
  branch: string;
  section: string;
  batch: string;
  admission_year: number;
  current_year: number;
  current_sem: number;
  status: StudentStatus;
  contact_number?: string;
  parent_name?: string;
  parent_contact?: string;
  address?: string;
  transport_mode?: TransportMode;
  bus_number?: string;
  bus_route?: string;
  hostel_name?: string;
  room_number?: string;
  roommates?: string;
  user_id?: string;
}

export interface CounsellingSession {
  id: string;
  student_id: string;
  academic_year: string;
  sem: number;
  session_no: number;
  date_of_counselling: string;
  attendance_percentage?: number;
  performance_summary?: string;
  behavioral_observations?: string;
  strengths?: string;
  weaknesses?: string;
  action_plan?: string;
  counsellor_remarks?: string;
  hod_remarks?: string;
  principal_remarks?: string;
  counsellor_signature: boolean;
  student_signature: boolean;
}

export interface LowAttendanceLetter {
  id: string;
  student_id: string;
  academic_year: string;
  sem: number;
  session_id?: string;
  attendance_percentage: number;
  explanation_letter: string;
  status: ApprovalStatus;
  submitted_at: string;
  counsellor_comments?: string;
  incharge_comments?: string;
  hod_comments?: string;
  director_comments?: string;
  rejection_reason?: string;
}
