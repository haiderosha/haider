/*
  # إنشاء جدول الدرجات

  1. الجداول الجديدة
    - `grades`
      - `id` (uuid, primary key)
      - `student_id` (uuid, foreign key)
      - `student_name` (text)
      - `type` (text)
      - `title` (text)
      - `grade` (numeric)
      - `max_grade` (numeric)
      - `date` (date)
      - `teacher_id` (uuid, foreign key)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. الأمان
    - تفعيل RLS على جدول `grades`
    - إضافة سياسات للمعلمين لإدارة درجات طلابهم فقط
*/

CREATE TABLE IF NOT EXISTS grades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  student_name text NOT NULL,
  type text NOT NULL CHECK (type IN ('assignment', 'exam', 'project')),
  title text NOT NULL,
  grade numeric NOT NULL,
  max_grade numeric NOT NULL,
  date date NOT NULL,
  teacher_id uuid NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- تفعيل Row Level Security
ALTER TABLE grades ENABLE ROW LEVEL SECURITY;

-- سياسة للمعلمين لقراءة درجات طلابهم فقط
CREATE POLICY "Teachers can read own grades"
  ON grades
  FOR SELECT
  TO authenticated
  USING (teacher_id = auth.uid());

-- سياسة للمعلمين لإضافة درجات جديدة
CREATE POLICY "Teachers can insert own grades"
  ON grades
  FOR INSERT
  TO authenticated
  WITH CHECK (teacher_id = auth.uid());

-- سياسة للمعلمين لتحديث الدرجات
CREATE POLICY "Teachers can update own grades"
  ON grades
  FOR UPDATE
  TO authenticated
  USING (teacher_id = auth.uid())
  WITH CHECK (teacher_id = auth.uid());

-- سياسة للمعلمين لحذف الدرجات
CREATE POLICY "Teachers can delete own grades"
  ON grades
  FOR DELETE
  TO authenticated
  USING (teacher_id = auth.uid());

-- إنشاء فهارس
CREATE INDEX IF NOT EXISTS grades_teacher_id_idx ON grades(teacher_id);
CREATE INDEX IF NOT EXISTS grades_student_id_idx ON grades(student_id);
CREATE INDEX IF NOT EXISTS grades_date_idx ON grades(date);

-- إنشاء trigger لتحديث updated_at تلقائياً
CREATE TRIGGER update_grades_updated_at
  BEFORE UPDATE ON grades
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();