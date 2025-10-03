/*
  # إنشاء جدول الطلاب

  1. الجداول الجديدة
    - `students`
      - `id` (uuid, primary key)
      - `name` (text)
      - `class` (text)
      - `parent_contact` (text)
      - `photo` (text, nullable)
      - `teacher_id` (uuid, foreign key)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. الأمان
    - تفعيل RLS على جدول `students`
    - إضافة سياسات للمعلمين لإدارة طلابهم فقط
*/

CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  class text NOT NULL,
  parent_contact text NOT NULL,
  photo text,
  teacher_id uuid NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- تفعيل Row Level Security
ALTER TABLE students ENABLE ROW LEVEL SECURITY;

-- سياسة للمعلمين لقراءة طلابهم فقط
CREATE POLICY "Teachers can read own students"
  ON students
  FOR SELECT
  TO authenticated
  USING (teacher_id = auth.uid());

-- سياسة للمعلمين لإضافة طلاب جدد
CREATE POLICY "Teachers can insert own students"
  ON students
  FOR INSERT
  TO authenticated
  WITH CHECK (teacher_id = auth.uid());

-- سياسة للمعلمين لتحديث طلابهم
CREATE POLICY "Teachers can update own students"
  ON students
  FOR UPDATE
  TO authenticated
  USING (teacher_id = auth.uid())
  WITH CHECK (teacher_id = auth.uid());

-- سياسة للمعلمين لحذف طلابهم
CREATE POLICY "Teachers can delete own students"
  ON students
  FOR DELETE
  TO authenticated
  USING (teacher_id = auth.uid());

-- إنشاء فهارس
CREATE INDEX IF NOT EXISTS students_teacher_id_idx ON students(teacher_id);
CREATE INDEX IF NOT EXISTS students_name_idx ON students(name);

-- إنشاء trigger لتحديث updated_at تلقائياً
CREATE TRIGGER update_students_updated_at
  BEFORE UPDATE ON students
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();