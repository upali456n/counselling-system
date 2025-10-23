# How to Create Users

Since the database is now set up, you need to create users via the Supabase Dashboard.

## Steps to Create Users:

1. Go to your Supabase Dashboard: https://app.supabase.com/project/uxojkikbcyfelvhndgtz

2. Navigate to **Authentication** → **Users** in the left sidebar

3. Click **Add User** button

4. Fill in the user details:
   - **Email**: The user's email (e.g., admin@nbkr.edu.in)
   - **Password**: Set a secure password
   - **Auto Confirm User**: Enable this checkbox (since email confirmation is disabled)
   - **User Metadata**: Add the following JSON:
     ```json
     {
       "name": "Admin User",
       "role": "admin"
     }
     ```

5. Click **Create User**

## Available Roles:
- `admin` - System administrator
- `director` - Director/Principal
- `hod` - Head of Department
- `incharge` - Section Incharge
- `counsellor` - Counsellor
- `student` - Student

## Example Users to Create:

### Admin User
- Email: `admin@nbkr.edu.in`
- Password: `Admin@123`
- Metadata: `{"name": "System Admin", "role": "admin"}`

### Test Student
- Email: `student@nbkr.edu.in`
- Password: `Student@123`
- Metadata: `{"name": "Test Student", "role": "student"}`

### Test Counsellor
- Email: `counsellor@nbkr.edu.in`
- Password: `Counsellor@123`
- Metadata: `{"name": "Test Counsellor", "role": "counsellor"}`

## After Creating Users:

The trigger will automatically create their profile in the `user_roles` table with the role and name from the metadata.

You can then log in using their email and password!
