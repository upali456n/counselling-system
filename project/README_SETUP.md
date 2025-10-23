# NBKR Institute Student Counseling System

A comprehensive web-based counseling management system with role-based access control, hierarchical approval workflows, and secure data management.

## Features

### Multi-Role Access System
- **Admin**: Data upload, year transition, system management
- **Director/Principal**: View all students, approve low attendance letters
- **HOD**: Department-level access, approvals
- **Class Incharge**: Section-level access, approvals
- **Counsellor**: Add counseling sessions, manage assigned students
- **Student**: View sessions, submit explanation letters

### Core Functionality
- ✅ Counseling session management (3 sessions per semester)
- ✅ Attendance tracking with automatic alerts
- ✅ Low attendance explanation letter workflow
- ✅ Hierarchical approval system (Counsellor → Incharge → HOD → Director)
- ✅ Academic performance tracking
- ✅ Student information management
- ✅ Year transition automation
- ✅ CSV bulk upload for students and assignments
- ✅ Comprehensive filtering and reporting

## Setup Instructions

### 1. Database Setup

1. Open your Supabase Dashboard: https://supabase.com/dashboard
2. Navigate to SQL Editor
3. Copy the entire contents of `supabase_migration.sql` file
4. Paste and execute in the SQL Editor
5. Verify all tables are created successfully

### 2. Create First Admin User

Run this SQL in Supabase SQL Editor to create your first admin account:

```sql
-- First, create a user through Supabase Auth UI or use this SQL
-- Replace with your desired email and password

INSERT INTO auth.users (
  id,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at
) VALUES (
  gen_random_uuid(),
  'admin@nbkr.edu.in',
  crypt('YourSecurePassword', gen_salt('bf')),
  now(),
  now(),
  now()
);

-- Then create the admin role (replace the email with your admin email)
INSERT INTO user_roles (id, email, role, name, designation)
SELECT id, email, 'admin', 'System Administrator', 'Admin'
FROM auth.users
WHERE email = 'admin@nbkr.edu.in';
```

### 3. Environment Setup

The `.env` file is already configured with Supabase credentials. Verify it contains:

```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Install Dependencies

```bash
npm install
```

### 5. Run the Application

```bash
npm run dev
```

The application will start at `http://localhost:5173`

## Usage Guide

### Initial Setup Flow

1. **Login as Admin**
   - Use the admin credentials you created
   - Email: admin@nbkr.edu.in
   - Password: (your chosen password)

2. **Upload Student Data**
   - Go to Admin Dashboard → Data Upload
   - Prepare a CSV file with columns:
     - student_id, reg_no, name, branch, section, batch, admission_year, current_year, current_sem, contact_number, parent_name, parent_contact
   - Select "Student List" and upload

3. **Upload Counsellor Assignments**
   - Prepare a CSV file with columns:
     - student_id, sem, counsellor_name, incharge_name, hod_name
   - Select "Counsellor Assignments" and upload

4. **Create User Accounts**
   - For each counsellor, HOD, incharge, director, and student:
     - Create auth account through Supabase Auth UI
     - Link to user_roles table with appropriate role

### Counselling Workflow

1. **Counsellor adds session**
   - Login as counsellor
   - Select student from assigned list
   - Fill counseling session form (Session 1, 2, or 3)
   - If attendance < 75%, student gets notification

2. **Student submits explanation letter**
   - Login as student
   - View counseling session
   - If attendance < 75%, write explanation letter
   - Submit for approval

3. **Hierarchical Approval**
   - Counsellor reviews and approves
   - Moves to Incharge for approval
   - Moves to HOD for approval
   - Finally Director approves
   - Each level can approve or reject with comments

4. **Director/Principal Overview**
   - Filter by academic year, semester, branch, section
   - View all student records
   - Bulk approve letters by section

### Year Transition

At the end of academic year:

1. Login as Admin
2. Go to Year Transition tab
3. Select from/to academic year
4. Execute transition
5. System automatically:
   - Promotes students to next semester
   - Marks 8th sem students as "Passed Out"
   - Maintains historical data

## CSV File Examples

### Students CSV
```csv
student_id,reg_no,name,branch,section,batch,admission_year,current_year,current_sem,contact_number,parent_name,parent_contact
22761A0501,R220501,John Doe,CSE,A,2022-26,2022,3,5,9876543210,John's Father,9876543211
22761A0502,R220502,Jane Smith,CSE,A,2022-26,2022,3,5,9876543212,Jane's Mother,9876543213
```

### Counsellor Assignments CSV
```csv
student_id,sem,counsellor_name,incharge_name,hod_name
22761A0501,5,Dr. Counsellor Name,Prof. Incharge Name,Dr. HOD Name
22761A0502,5,Dr. Counsellor Name,Prof. Incharge Name,Dr. HOD Name
```

## Security Features

- ✅ Row Level Security (RLS) on all tables
- ✅ Role-based data access
- ✅ Encrypted passwords
- ✅ Session management
- ✅ Secure API calls
- ✅ Input validation
- ✅ SQL injection protection

## Database Schema

### Main Tables
1. `user_roles` - User accounts with roles
2. `students` - Student master data
3. `counsellor_assignment` - Counsellor-student mapping
4. `counselling_sessions` - Session records
5. `low_attendance_letters` - Explanation letters
6. `academic_performance` - Marks and grades
7. `attendance_records` - Monthly attendance
8. `year_transition_log` - Year change history

## Support

For issues or questions:
1. Check database RLS policies
2. Verify user roles are correctly assigned
3. Check browser console for errors
4. Verify Supabase connection

## Technology Stack

- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Icons**: Lucide React

## Important Notes

1. **Data Safety**: All operations maintain historical data
2. **No Data Loss**: Year transitions preserve all records
3. **Audit Trail**: All actions are logged
4. **Backup**: Regular database backups recommended
5. **Access Control**: Strictly enforced through RLS

## Future Enhancements

- PDF report generation
- Email notifications
- Performance analytics
- Mobile app
- Bulk operations
- Advanced filtering
