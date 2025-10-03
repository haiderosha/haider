import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Session, User } from '@supabase/supabase-js';

export interface Teacher {
  id: string;
  name: string;
  email: string;
  subject: string;
  profilePhoto?: string;
  created_at?: string;
}

interface AuthContextType {
  teacher: Teacher | null;
  user: User | null;
  session: Session | null;
  isLoggedIn: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (teacher: Omit<Teacher, 'id'>, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<Teacher>) => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        loadTeacherProfile(session.user.id);
      } else {
        setIsLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          await loadTeacherProfile(session.user.id);
        } else {
          setTeacher(null);
          setIsLoading(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const loadTeacherProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('teachers')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error loading teacher profile:', error);
      } else if (data) {
        const formattedTeacher: Teacher = {
          id: data.id,
          name: data.name,
          email: data.email,
          subject: data.subject,
          profilePhoto: data.profile_photo,
          created_at: data.created_at,
        };
        setTeacher(formattedTeacher);
      }
    } catch (error) {
      console.error('Error loading teacher data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Login error:', error);
        return false;
      }

      if (data.user) {
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Error during login:', error);
      return false;
    }
  };

  const signup = async (newTeacher: Omit<Teacher, 'id'>, password: string): Promise<boolean> => {
    try {
      // Sign up with Supabase Auth
      const { data, error } = await supabase.auth.signUp({
        email: newTeacher.email,
        password,
      });

      if (error) {
        console.error('Signup error:', error);
        return false;
      }

      if (data.user) {
        // Create teacher profile in database
        const { error: profileError } = await supabase
          .from('teachers')
          .insert([
            {
              id: data.user.id,
              name: newTeacher.name,
              email: newTeacher.email,
              subject: newTeacher.subject,
              profile_photo: newTeacher.profilePhoto,
            },
          ]);

        if (profileError) {
          console.error('Error creating teacher profile:', profileError);
          return false;
        }

        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Error during signup:', error);
      return false;
    }
  };

  const logout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Logout error:', error);
      }
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  const updateProfile = async (updates: Partial<Teacher>) => {
    if (!teacher || !user) return;
    
    try {
      const { error } = await supabase
        .from('teachers')
        .update({
          name: updates.name,
          subject: updates.subject,
          profile_photo: updates.profilePhoto,
        })
        .eq('id', user.id);

      if (error) {
        console.error('Error updating profile:', error);
        throw error;
      }

      // Update local state
      const updatedTeacher = { ...teacher, ...updates };
      setTeacher(updatedTeacher);
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  };

  const isLoggedIn = teacher !== null;

  return (
    <AuthContext.Provider value={{
      teacher,
      user,
      session,
      isLoggedIn,
      login,
      signup,
      logout,
      updateProfile,
      isLoading,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}