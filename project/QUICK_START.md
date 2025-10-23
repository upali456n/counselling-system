# Quick Start Guide - NBKR Counseling System

## Step 1: Apply Database Migration

1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Select your project
3. Click on "SQL Editor" in the left sidebar
4. Click "New Query"
5. Open the `supabase_migration.sql` file from this project
6. Copy ALL the contents and paste into the SQL Editor
7. Click "Run" to execute
8. You should see "Success. No rows returned" - this is normal!

## Step 2: Create Your First Admin Account

### Option A: Using Supabase Auth UI (Recommended)
1. In Supabase Dashboard, go to "Authentication" → "Users"
2. Click "Add User"
3. Enter email: `admin@nbkr.edu.in`
4. Enter a strong password
5. Click "Create User"
6. Copy the User ID that appears

Now run this SQL in SQL Editor (replace YOUR_USER_ID):
```sql
INSERT INTO user_roles (id, email, role, name, designation)
VALUES (
  'YOUR_USER_ID',
  'admin@nbkr.edu.in',
  'admin',
  'System Administrator',
  'Admin'
);
```

### Option B: Using SQL Only
```sql
-- This creates both auth user and role in one go
-- Change email and password as needed
DO $$
DECLARE
  new_user_id uuid;
BEGIN
  -- Create auth user (change password here)
  INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    created_at,
    updated_at,
    confirmation_token,
    recovery_token
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    gen_random_uuid(),
    'authenticated',
    'authenticated',
    'admin@nbkr.edu.in',
    crypt('Admin@123', gen_salt('bf')),
    now(),
    now(),
    now(),
    '',
    ''
  ) RETURNING id INTO new_user_id;

  -- Create user role
  INSERT INTO user_roles (id, email, role, name, designation)
  VALUES (
    new_user_id,
    'admin@nbkr.edu.in',
    'admin',
    'System Administrator',
    'Admin'
  );
END $$;
```

## Step 3: Run the Application

```bash
npm install
npm run dev
```

Open browser to: http://localhost:5173

Login with:
- Email: admin@nbkr.edu.in
- Password: (what you set in Step 2)

## Step 4: Upload Initial Data

### Create Sample Students CSV
Create a file named `students.csv`:

```csv
student_id,reg_no,name,branch,section,batch,admission_year,current_year,current_sem,contact_number,parent_name,parent_contact
22761A0501,R220501,Rajesh Kumar,CSE,A,2022-26,2022,3,5,9876543210,Mr. Kumar,9876543211
22761A0502,R220502,Priya Sharma,CSE,A,2022-26,2022,3,5,9876543212,Mrs. Sharma,9876543213
22761A0503,R220503,Amit Patel,CSE-AIML,A,2022-26,2022,3,5,9876543214,Mr. Patel,9876543215
22761A0504,R220504,Sneha Reddy,CSE-DS,A,2022-26,2022,3,5,9876543216,Mr. Reddy,9876543217
```

### Upload Students
1. Login as Admin
2. Go to "Data Upload" tab
3. Select Academic Year: 2025-26
4. Select Upload Type: "Student List"
5. Click and upload your `students.csv`
6. Wait for success message

## Step 5: Create Additional Users

For each counsellor, HOD, etc., you need to:

### Create Counsellor Example
```sql
-- First create auth user through Supabase Auth UI
-- Then link to role:
INSERT INTO user_roles (id, email, role, name, faculty_id, branch, designation)
VALUES (
  'USER_ID_FROM_AUTH',
  'counsellor1@nbkr.edu.in',
  'counsellor',
  'Dr. Counsellor Name',
  'FAC001',
  'CSE',
  'Assistant Professor'
);
```

### Create Student Example
```sql
-- First create auth user through Supabase Auth UI
-- Then link to role and student record:
INSERT INTO user_roles (id, email, role, name, student_id, branch)
VALUES (
  'USER_ID_FROM_AUTH',
  'student1@nbkr.edu.in',
  'student',
  'Rajesh Kumar',
  '22761A0501',
  'CSE'
);

-- Also update the students table
UPDATE students
SET user_id = 'USER_ID_FROM_AUTH'
WHERE student_id = '22761A0501';
```

## Step 6: Create Counsellor Assignments CSV

Create `counsellor_assignments.csv`:

```csv
student_id,sem,counsellor_name,incharge_name,hod_name
22761A0501,5,Dr. Counsellor Name,Prof. Incharge Name,Dr. HOD Name
22761A0502,5,Dr. Counsellor Name,Prof. Incharge Name,Dr. HOD Name
22761A0503,5,Dr. Another Counsellor,Prof. Incharge Name,Dr. HOD Name
```

Upload via Admin Dashboard → Data Upload → Counsellor Assignments

## Troubleshooting

### Cannot Login
- Check if user exists in auth.users table
- Check if user_roles entry exists with correct role
- Verify email matches exactly

### Students Not Showing
- Check if counsellor_assignment exists for current academic year
- Verify student status is 'active'
- Check branch and section match

### Permission Denied Errors
- RLS policies enforce strict access control
- Check user role matches expected permissions
- Verify user_id is linked correctly for students

### Database Connection Issues
- Verify .env file has correct VITE_SUPABASE_URL
- Verify .env file has correct VITE_SUPABASE_ANON_KEY
- Check Supabase project is not paused

## Test the System

1. **As Admin**: Upload data, perform year transition
2. **As Counsellor**: Add counseling session for assigned student
3. **As Student**: View session, submit explanation letter if attendance < 75%
4. **As Counsellor**: Approve the letter
5. **As Director**: View all data with filters

## Important SQL Queries

### Check All Users
```sql
SELECT ur.email, ur.role, ur.name
FROM user_roles ur
ORDER BY ur.role;
```

### Check Students
```sql
SELECT student_id, name, branch, section, current_year, current_sem, status
FROM students
ORDER BY branch, section, student_id;
```

### Check Counsellor Assignments
```sql
SELECT ca.student_id, s.name, ca.counsellor_name, ca.academic_year
FROM counsellor_assignment ca
JOIN students s ON s.student_id = ca.student_id
WHERE ca.academic_year = '2025-26'
ORDER BY ca.student_id;
```

### Check Counselling Sessions
```sql
SELECT cs.student_id, s.name, cs.sem, cs.session_no,
       cs.attendance_percentage, cs.date_of_counselling
FROM counselling_sessions cs
JOIN students s ON s.student_id = cs.student_id
ORDER BY cs.date_of_counselling DESC;
```

## Need Help?

- Check README_SETUP.md for detailed documentation
- Review supabase_migration.sql for database schema
- Check browser console for error messages
- Verify all RLS policies are enabled
