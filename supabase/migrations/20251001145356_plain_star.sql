/*
  # إنشاء جدول الحضور

  1. الجداول الجديدة
    - `attendance`
      - `id` (uuid, primary key)
      - `student_id` (uuid, foreign key)
      - `student_name` (text)
      - `date` (date)
      - `status` (text)
      - `teacher_id` (uuid, foreign key)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. الأمان
    - تفعيل RLS على جدول `attendance`
    - إضافة سياسات للمعلمين لإدارة حضور طلابهم فقط

  3. القيود
    - قيد فريد على (student_id, date, teacher_id) لمنع التكرار
*/

CREATE TABLE IF NOT EXISTS attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  student_name text NOT NULL,
  date date NOT NULL,
  status text NOT NULL CHECK (status IN ('present', 'absent')),
  teacher_id uuid NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(student_id, date, teacher_id)
);

-- تفعيل Row Level Security
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;

-- سياسة للمعلمين لقراءة حضور طلابهم فقط
CREATE POLICY "Teachers can read own attendance"
  ON attendance
  FOR SELECT
  TO authenticated
  USING (teacher_id = auth.uid());

-- سياسة للمعلمين لإضافة سجلات حضور جديدة
CREATE POLICY "Teachers can insert own attendance"
  ON attendance
  FOR INSERT
  TO authenticated
  WITH CHECK (teacher_id = auth.uid());

-- سياسة للمعلمين لتحديث سجلات الحضور
CREATE POLICY "Teachers can update own attendance"
  ON attendance
  FOR UPDATE
  TO authenticated
  USING (teacher_id = auth.uid())
  WITH CHECK (teacher_id = auth.uid());

-- سياسة للمعلمين لحذف سجلات الحضور
CREATE POLICY "Teachers can delete own attendance"
  ON attendance
  FOR DELETE
  TO authenticated
  USING (teacher_id = auth.uid());

-- إنشاء فهارس
CREATE INDEX IF NOT EXISTS attendance_teacher_id_idx ON attendance(teacher_id);
CREATE INDEX IF NOT EXISTS attendance_student_id_idx ON attendance(student_id);
CREATE INDEX IF NOT EXISTS attendance_date_idx ON attendance(date);

-- إنشاء trigger لتحديث updated_at تلقائياً
CREATE TRIGGER update_attendance_updated_at
  BEFORE UPDATE ON attendance
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();