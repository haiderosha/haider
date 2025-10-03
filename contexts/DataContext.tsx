import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from './AuthContext';

export interface Student {
  id: string;
  name: string;
  class: string;
  parentContact: string;
  photo?: string;
  teacherId: string;
  created_at?: string;
}

export interface Grade {
  id: string;
  studentId: string;
  studentName: string;
  type: 'assignment' | 'exam' | 'project';
  title: string;
  grade: number;
  maxGrade: number;
  date: string;
  teacherId: string;
  created_at?: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  date: string;
  status: 'present' | 'absent';
  teacherId: string;
  created_at?: string;
}

export interface Class {
  id: string;
  subject: 'Arabic' | 'English' | 'Mathematics' | 'Science' | 'Social Studies' | 'Physical Education' | 'Art' | 'Islamic Studies' | 'Ethics';
  dayOfWeek: 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday';
  time?: string;
  notes?: string;
  teacherId: string;
  created_at?: string;
}

interface DataContextType {
  students: Student[];
  grades: Grade[];
  attendance: AttendanceRecord[];
  classes: Class[];
  addStudent: (student: Omit<Student, 'id' | 'teacherId'>) => Promise<void>;
  updateStudent: (id: string, student: Partial<Student>) => Promise<void>;
  deleteStudent: (id: string) => Promise<void>;
  deleteAllStudents: () => Promise<void>;
  addGrade: (grade: Omit<Grade, 'id' | 'teacherId'>) => Promise<void>;
  updateGrade: (id: string, grade: Partial<Grade>) => Promise<void>;
  deleteGrade: (id: string) => Promise<void>;
  markAttendance: (studentId: string, studentName: string, status: 'present' | 'absent', date: string) => Promise<void>;
  updateAttendance: (id: string, status: 'present' | 'absent') => Promise<void>;
  deleteAttendance: (id: string) => Promise<void>;
  addClass: (classItem: Omit<Class, 'id' | 'teacherId'>) => Promise<void>;
  updateClass: (id: string, classItem: Partial<Class>) => Promise<void>;
  deleteClass: (id: string) => Promise<void>;
  getClassesByDay: (day: string) => Class[];
  getStudentGrades: (studentId: string) => Grade[];
  getStudentAttendance: (studentId: string) => AttendanceRecord[];
  getTodayAttendance: () => AttendanceRecord[];
  isLoading: boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { teacher } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (teacher) {
      loadData();
    } else {
      setStudents([]);
      setGrades([]);
      setAttendance([]);
      setClasses([]);
      setIsLoading(false);
    }
  }, [teacher]);

  const loadData = async () => {
    if (!teacher) return;
    
    try {
      setIsLoading(true);
      
      // Load students
      const { data: studentsData, error: studentsError } = await supabase
        .from('students')
        .select('*')
        .eq('teacher_id', teacher.id)
        .order('created_at', { ascending: false });

      if (studentsError) {
        console.error('Error loading students:', studentsError);
      } else {
        setStudents(studentsData || []);
      }

      // Load grades
      const { data: gradesData, error: gradesError } = await supabase
        .from('grades')
        .select('*')
        .eq('teacher_id', teacher.id)
        .order('created_at', { ascending: false });

      if (gradesError) {
        console.error('Error loading grades:', gradesError);
      } else {
        const formattedGrades = (gradesData || []).map(grade => ({
          id: grade.id,
          studentId: grade.student_id,
          studentName: grade.student_name,
          type: grade.type,
          title: grade.title,
          grade: Number(grade.grade) || 0,
          maxGrade: Number(grade.max_grade) || 0,
          date: grade.date,
          teacherId: grade.teacher_id,
          created_at: grade.created_at,
        }));
        setGrades(formattedGrades);
      }

      // Load attendance
      const { data: attendanceData, error: attendanceError } = await supabase
        .from('attendance')
        .select('*')
        .eq('teacher_id', teacher.id)
        .order('created_at', { ascending: false });

      if (attendanceError) {
        console.error('Error loading attendance:', attendanceError);
      } else {
        const formattedAttendance = (attendanceData || []).map(record => ({
          id: record.id,
          studentId: record.student_id,
          studentName: record.student_name,
          date: record.date,
          status: record.status,
          teacherId: record.teacher_id,
          created_at: record.created_at,
        }));
        setAttendance(formattedAttendance);
      }

      // Load classes
      const { data: classesData, error: classesError } = await supabase
        .from('classes')
        .select('*')
        .eq('teacher_id', teacher.id)
        .order('created_at', { ascending: false });

      if (classesError) {
        console.error('Error loading classes:', classesError);
      } else {
        const formattedClasses = (classesData || []).map(classItem => ({
          id: classItem.id,
          subject: classItem.subject,
          dayOfWeek: classItem.day_of_week,
          time: classItem.time,
          notes: classItem.notes,
          teacherId: classItem.teacher_id,
          created_at: classItem.created_at,
        }));
        setClasses(formattedClasses);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addStudent = async (student: Omit<Student, 'id' | 'teacherId'>) => {
    if (!teacher) return;
    
    try {
      const { data, error } = await supabase
        .from('students')
        .insert([
          {
            name: student.name,
            class: student.class,
            parent_contact: student.parentContact,
            photo: student.photo,
            teacher_id: teacher.id,
          },
        ])
        .select()
        .single();

      if (error) {
        console.error('Error adding student:', error);
        throw error;
      }

      if (data) {
        const newStudent: Student = {
          id: data.id,
          name: data.name,
          class: data.class,
          parentContact: data.parent_contact,
          photo: data.photo,
          teacherId: data.teacher_id,
          created_at: data.created_at,
        };
        setStudents(prev => [newStudent, ...prev]);
      }
    } catch (error) {
      console.error('Error adding student:', error);
      throw error;
    }
  };

  const updateStudent = async (id: string, studentUpdates: Partial<Student>) => {
    try {
      const { error } = await supabase
        .from('students')
        .update({
          name: studentUpdates.name,
          class: studentUpdates.class,
          parent_contact: studentUpdates.parentContact,
          photo: studentUpdates.photo,
        })
        .eq('id', id);

      if (error) {
        console.error('Error updating student:', error);
        throw error;
      }

      setStudents(prev => prev.map(student =>
        student.id === id ? { ...student, ...studentUpdates } : student
      ));
    } catch (error) {
      console.error('Error updating student:', error);
      throw error;
    }
  };

  const deleteStudent = async (id: string) => {
    try {
      const { error } = await supabase
        .from('students')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting student:', error);
        throw error;
      }

      setStudents(prev => prev.filter(student => student.id !== id));
      setGrades(prev => prev.filter(grade => grade.studentId !== id));
      setAttendance(prev => prev.filter(record => record.studentId !== id));
    } catch (error) {
      console.error('Error deleting student:', error);
      throw error;
    }
  };

  const deleteAllStudents = async () => {
    if (!teacher) return;
    
    try {
      const { error } = await supabase
        .from('students')
        .delete()
        .eq('teacher_id', teacher.id);

      if (error) {
        console.error('Error deleting all students:', error);
        throw error;
      }

      setStudents([]);
      setGrades([]);
      setAttendance([]);
    } catch (error) {
      console.error('Error deleting all students:', error);
      throw error;
    }
  };

  const addGrade = async (grade: Omit<Grade, 'id' | 'teacherId'>) => {
    if (!teacher) return;
    
    try {
      const { data, error } = await supabase
        .from('grades')
        .insert([
          {
            student_id: grade.studentId,
            student_name: grade.studentName,
            type: grade.type,
            title: grade.title,
            grade: grade.grade,
            max_grade: grade.maxGrade,
            date: grade.date,
            teacher_id: teacher.id,
          },
        ])
        .select()
        .single();

      if (error) {
        console.error('Error adding grade:', error);
        throw error;
      }

      if (data) {
        const newGrade: Grade = {
          id: data.id,
          studentId: data.student_id,
          studentName: data.student_name,
          type: data.type,
          title: data.title,
          grade: Number(data.grade) || 0,
          maxGrade: Number(data.max_grade) || 0,
          date: data.date,
          teacherId: data.teacher_id,
          created_at: data.created_at,
        };
        setGrades(prev => [newGrade, ...prev]);
      }
    } catch (error) {
      console.error('Error adding grade:', error);
      throw error;
    }
  };

  const updateGrade = async (id: string, gradeUpdates: Partial<Grade>) => {
    try {
      const { error } = await supabase
        .from('grades')
        .update({
          student_name: gradeUpdates.studentName,
          type: gradeUpdates.type,
          title: gradeUpdates.title,
          grade: gradeUpdates.grade,
          max_grade: gradeUpdates.maxGrade,
          date: gradeUpdates.date,
        })
        .eq('id', id);

      if (error) {
        console.error('Error updating grade:', error);
        throw error;
      }

      setGrades(prev => prev.map(grade =>
        grade.id === id ? { 
          ...grade, 
          ...gradeUpdates,
          grade: gradeUpdates.grade ? Number(gradeUpdates.grade) : grade.grade,
          maxGrade: gradeUpdates.maxGrade ? Number(gradeUpdates.maxGrade) : grade.maxGrade,
        } : grade
      ));
    } catch (error) {
      console.error('Error updating grade:', error);
      throw error;
    }
  };

  const deleteGrade = async (id: string) => {
    try {
      const { error } = await supabase
        .from('grades')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting grade:', error);
        throw error;
      }

      setGrades(prev => prev.filter(grade => grade.id !== id));
    } catch (error) {
      console.error('Error deleting grade:', error);
      throw error;
    }
  };

  const markAttendance = async (studentId: string, studentName: string, status: 'present' | 'absent', date: string) => {
    if (!teacher) return;
    
    try {
      // Check if attendance already exists
      const { data: existingData, error: checkError } = await supabase
        .from('attendance')
        .select('id')
        .eq('student_id', studentId)
        .eq('date', date)
        .eq('teacher_id', teacher.id)
        .maybeSingle();

      if (checkError && checkError.code !== 'PGRST116') {
        console.error('Error checking attendance:', checkError);
        throw checkError;
      }

      if (existingData) {
        // Update existing record
        const { error } = await supabase
          .from('attendance')
          .update({ status })
          .eq('id', existingData.id);

        if (error) {
          console.error('Error updating attendance:', error);
          throw error;
        }

        setAttendance(prev => prev.map(record =>
          record.id === existingData.id ? { ...record, status } : record
        ));
      } else {
        // Create new record
        const { data, error } = await supabase
          .from('attendance')
          .insert([
            {
              student_id: studentId,
              student_name: studentName,
              date,
              status,
              teacher_id: teacher.id,
            },
          ])
          .select()
          .single();

        if (error) {
          console.error('Error adding attendance:', error);
          throw error;
        }

        if (data) {
          const newRecord: AttendanceRecord = {
            id: data.id,
            studentId: data.student_id,
            studentName: data.student_name,
            date: data.date,
            status: data.status,
            teacherId: data.teacher_id,
            created_at: data.created_at,
          };
          setAttendance(prev => [newRecord, ...prev]);
        }
      }
    } catch (error) {
      console.error('Error marking attendance:', error);
      throw error;
    }
  };

  const updateAttendance = async (id: string, status: 'present' | 'absent') => {
    try {
      const { error } = await supabase
        .from('attendance')
        .update({ status })
        .eq('id', id);

      if (error) {
        console.error('Error updating attendance:', error);
        throw error;
      }

      setAttendance(prev => prev.map(record =>
        record.id === id ? { ...record, status } : record
      ));
    } catch (error) {
      console.error('Error updating attendance:', error);
      throw error;
    }
  };

  const deleteAttendance = async (id: string) => {
    try {
      const { error } = await supabase
        .from('attendance')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting attendance:', error);
        throw error;
      }

      setAttendance(prev => prev.filter(record => record.id !== id));
    } catch (error) {
      console.error('Error deleting attendance:', error);
      throw error;
    }
  };

  const getStudentGrades = (studentId: string) => {
    return grades.filter(grade => grade.studentId === studentId);
  };

  const getStudentAttendance = (studentId: string) => {
    return attendance.filter(record => record.studentId === studentId);
  };

  const getTodayAttendance = () => {
    const today = new Date().toISOString().split('T')[0];
    return attendance.filter(record => record.date === today);
  };

  const addClass = async (classItem: Omit<Class, 'id' | 'teacherId'>) => {
    if (!teacher) return;

    try {
      const { data, error } = await supabase
        .from('classes')
        .insert([
          {
            subject: classItem.subject,
            day_of_week: classItem.dayOfWeek,
            time: classItem.time,
            notes: classItem.notes,
            teacher_id: teacher.id,
          },
        ])
        .select()
        .single();

      if (error) {
        console.error('Error adding class:', error);
        throw error;
      }

      if (data) {
        const newClass: Class = {
          id: data.id,
          subject: data.subject,
          dayOfWeek: data.day_of_week,
          time: data.time,
          notes: data.notes,
          teacherId: data.teacher_id,
          created_at: data.created_at,
        };
        setClasses(prev => [newClass, ...prev]);
      }
    } catch (error) {
      console.error('Error adding class:', error);
      throw error;
    }
  };

  const updateClass = async (id: string, classUpdates: Partial<Class>) => {
    try {
      const { error } = await supabase
        .from('classes')
        .update({
          subject: classUpdates.subject,
          day_of_week: classUpdates.dayOfWeek,
          time: classUpdates.time,
          notes: classUpdates.notes,
        })
        .eq('id', id);

      if (error) {
        console.error('Error updating class:', error);
        throw error;
      }

      setClasses(prev => prev.map(classItem =>
        classItem.id === id ? { ...classItem, ...classUpdates } : classItem
      ));
    } catch (error) {
      console.error('Error updating class:', error);
      throw error;
    }
  };

  const deleteClass = async (id: string) => {
    try {
      const { error } = await supabase
        .from('classes')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting class:', error);
        throw error;
      }

      setClasses(prev => prev.filter(classItem => classItem.id !== id));
    } catch (error) {
      console.error('Error deleting class:', error);
      throw error;
    }
  };

  const getClassesByDay = (day: string) => {
    return classes.filter(classItem => classItem.dayOfWeek === day);
  };

  return (
    <DataContext.Provider value={{
      students,
      grades,
      attendance,
      classes,
      addStudent,
      updateStudent,
      deleteStudent,
      deleteAllStudents,
      addGrade,
      updateGrade,
      deleteGrade,
      markAttendance,
      updateAttendance,
      deleteAttendance,
      addClass,
      updateClass,
      deleteClass,
      getClassesByDay,
      getStudentGrades,
      getStudentAttendance,
      getTodayAttendance,
      isLoading,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}