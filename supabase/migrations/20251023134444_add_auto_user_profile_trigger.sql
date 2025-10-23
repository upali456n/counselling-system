/*
  # Add automatic user profile creation

  ## Overview
  Creates a database trigger that automatically creates a user_roles entry when a new user signs up

  ## Changes
  1. Create a function that extracts user metadata and creates a user_roles record
  2. Create a trigger that fires when a new user is created in auth.users

  ## Security
  - Function runs with SECURITY DEFINER to bypass RLS
  - Only creates profile if one doesn't already exist

  ## Notes
  - This ensures every authenticated user has a profile
  - Metadata from auth.users.raw_user_meta_data is used to populate role and name
  - Default role is 'student' if not specified
*/

-- Function to handle new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.user_roles (id, email, role, name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'student'),
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1))
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to automatically create user profile
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();