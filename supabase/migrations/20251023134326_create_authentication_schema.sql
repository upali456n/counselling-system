/*
  # Create Authentication and User Management Schema

  ## Overview
  Sets up the complete authentication system for the NBKR Student Counseling System

  ## New Tables
  
  ### `user_roles`
  - `id` (uuid, primary key) - Links to auth.users
  - `email` (text, unique, not null) - User's email address
  - `role` (text, not null) - User role (admin, director, principal, hod, incharge, counsellor, student)
  - `name` (text, not null) - Full name of the user
  - `faculty_id` (text) - Faculty identifier for staff members
  - `student_id` (text) - Student identifier for students
  - `branch` (text) - Department/branch
  - `section` (text) - Section for students
  - `designation` (text) - Job designation for staff
  - `created_at` (timestamptz) - Record creation timestamp

  ## Security
  - Enable RLS on `user_roles` table
  - Add policy for users to read their own profile
  - Add policy for authenticated users to read other user profiles (needed for counseling system)

  ## Notes
  - The `id` field must match the UUID from auth.users table
  - Users must be created via Supabase Auth first, then their profile added to user_roles
*/

-- Create user_roles table
CREATE TABLE IF NOT EXISTS user_roles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  role text NOT NULL CHECK (role IN ('admin', 'director', 'principal', 'hod', 'incharge', 'counsellor', 'student')),
  name text NOT NULL,
  faculty_id text,
  student_id text,
  branch text,
  section text,
  designation text,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own profile
CREATE POLICY "Users can read own profile"
  ON user_roles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Policy: Authenticated users can read other profiles (needed for counseling system)
CREATE POLICY "Authenticated users can read profiles"
  ON user_roles
  FOR SELECT
  TO authenticated
  USING (true);