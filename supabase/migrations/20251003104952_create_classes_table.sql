/*
  # إنشاء جدول الحصص الدراسية

  1. الجداول الجديدة
    - `classes`
      - `id` (uuid, primary key)
      - `teacher_id` (uuid, foreign key to auth.users)
      - `subject` (text) - اسم المادة (Arabic, English, Mathematics, Science, Social Studies, Physical Education, Art, Islamic Studies, Ethics)
      - `day_of_week` (text) - اليوم (Sunday, Monday, Tuesday, Wednesday, Thursday)
      - `time` (text, nullable) - وقت الحصة اختياري
      - `notes` (text, nullable) - ملاحظات إضافية
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. الأمان
    - تفعيل RLS على جدول `classes`
    - إضافة سياسات للمعلمين لإدارة حصصهم الدراسية بشكل كامل
    
  3. الفهارس
    - فهرس على teacher_id و day_of_week لتسريع الاستعلامات اليومية
    
  4. القيود
    - قيد على قيم المواد الدراسية المحددة
    - قيد على أيام الدراسة من الأحد إلى الخميس
*/

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TABLE IF NOT EXISTS classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  subject text NOT NULL CHECK (subject IN ('Arabic', 'English', 'Mathematics', 'Science', 'Social Studies', 'Physical Education', 'Art', 'Islamic Studies', 'Ethics')),
  day_of_week text NOT NULL CHECK (day_of_week IN ('Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday')),
  time text,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE classes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Teachers can read own classes"
  ON classes
  FOR SELECT
  TO authenticated
  USING (auth.uid() = teacher_id);

CREATE POLICY "Teachers can insert own classes"
  ON classes
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = teacher_id);

CREATE POLICY "Teachers can update own classes"
  ON classes
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = teacher_id)
  WITH CHECK (auth.uid() = teacher_id);

CREATE POLICY "Teachers can delete own classes"
  ON classes
  FOR DELETE
  TO authenticated
  USING (auth.uid() = teacher_id);

CREATE INDEX IF NOT EXISTS classes_teacher_day_idx ON classes(teacher_id, day_of_week);
CREATE INDEX IF NOT EXISTS classes_teacher_id_idx ON classes(teacher_id);

CREATE TRIGGER update_classes_updated_at
  BEFORE UPDATE ON classes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
