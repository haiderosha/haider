/*
  # إنشاء جدول المعلمين

  1. الجداول الجديدة
    - `teachers`
      - `id` (uuid, primary key, مرتبط بـ auth.users)
      - `name` (text)
      - `email` (text, unique)
      - `subject` (text)
      - `profile_photo` (text, nullable)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. الأمان
    - تفعيل RLS على جدول `teachers`
    - إضافة سياسات للمعلمين لقراءة وتحديث بياناتهم الخاصة
*/

CREATE TABLE IF NOT EXISTS teachers (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  subject text NOT NULL,
  profile_photo text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- تفعيل Row Level Security
ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;

-- سياسة للمعلمين لقراءة بياناتهم الخاصة
CREATE POLICY "Teachers can read own data"
  ON teachers
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- سياسة للمعلمين لتحديث بياناتهم الخاصة
CREATE POLICY "Teachers can update own data"
  ON teachers
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- سياسة لإنشاء ملف المعلم عند التسجيل
CREATE POLICY "Teachers can insert own data"
  ON teachers
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- إنشاء فهرس على البريد الإلكتروني
CREATE INDEX IF NOT EXISTS teachers_email_idx ON teachers(email);

-- إنشاء trigger لتحديث updated_at تلقائياً
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_teachers_updated_at
  BEFORE UPDATE ON teachers
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();