import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import type { User as SupabaseUser, Session } from '@supabase/supabase-js';
import { supabase, auth } from '../lib/supabase';

// Define types compatible with existing components
interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  needsEmailConfirmation: boolean;
  registrationEmail: string | null;
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

interface AuthContextType {
  authState: AuthState;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  supabaseUser: SupabaseUser | null;
  session: Session | null;
  updateProfile: (updates: { name?: string; avatar?: string }) => Promise<void>;
  updatePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  sendEmailVerification: () => Promise<void>;
  updateEmail: (newEmail: string, password: string) => Promise<void>;
}

// Helper function to convert Supabase user to our User type
const convertSupabaseUser = (supabaseUser: SupabaseUser): User => {
  return {
    id: supabaseUser.id,
    email: supabaseUser.email || '',
    name: supabaseUser.user_metadata?.full_name || supabaseUser.user_metadata?.name || supabaseUser.email?.split('@')[0] || 'User',
    avatar: supabaseUser.user_metadata?.avatar_url,
    createdAt: new Date(supabaseUser.created_at),
    updatedAt: new Date(supabaseUser.updated_at || supabaseUser.created_at),
  };
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<SupabaseUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [needsEmailConfirmation, setNeedsEmailConfirmation] = useState(false);
  const [registrationEmail, setRegistrationEmail] = useState<string | null>(null);

  const authState: AuthState = {
    user,
    isAuthenticated: !!user,
    isLoading,
    error,
    needsEmailConfirmation,
    registrationEmail
  };

  const login = async (credentials: LoginCredentials) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const { data, error: loginError } = await auth.signIn(credentials.email, credentials.password);
      
      if (loginError) {
        throw new Error(loginError.message);
      }
      
      if (data.user) {
        const convertedUser = convertSupabaseUser(data.user);
        setUser(convertedUser);
        setSupabaseUser(data.user);
        setSession(data.session);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login gagal';
      setError(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (credentials: RegisterCredentials) => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Validasi password
      if (credentials.password !== credentials.confirmPassword) {
        throw new Error('Password dan konfirmasi password tidak sama');
      }
      
      if (credentials.password.length < 6) {
        throw new Error('Password minimal 6 karakter');
      }
      
      const { data, error: registerError } = await auth.signUp(
        credentials.email, 
        credentials.password, 
        credentials.name
      );
      
      if (registerError) {
        throw new Error(registerError.message);
      }
      
      if (data.user) {
        // Check if user needs email confirmation
        if (!data.session && data.user && !data.user.email_confirmed_at) {
          // Redirect to OTP verification page
          window.location.href = `/verify-email?email=${encodeURIComponent(credentials.email)}`;
        } else {
          const convertedUser = convertSupabaseUser(data.user);
          setUser(convertedUser);
          setSupabaseUser(data.user);
          setSession(data.session);
        }
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registrasi gagal';
      setError(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      const { error } = await auth.signOut();
      if (error) {
        console.error('Logout error:', error);
      }
      
      // Clear state
      setUser(null);
      setSupabaseUser(null);
      setSession(null);
      setError(null);
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const clearError = () => {
    setError(null);
    setNeedsEmailConfirmation(false);
    setRegistrationEmail(null);
  };

  const updateProfile = async (updates: { name?: string; avatar?: string }) => {
    if (!supabaseUser) {
      throw new Error('No user logged in');
    }

    setIsLoading(true);
    setError(null);
    
    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          full_name: updates.name,
          avatar_url: updates.avatar
        }
      });
      
      if (error) {
        throw new Error(error.message);
      }
      
      // Update local user state
      if (user) {
        const updatedUser = {
          ...user,
          name: updates.name || user.name,
          avatar: updates.avatar || user.avatar,
          updatedAt: new Date()
        };
        setUser(updatedUser);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Update profile gagal';
      setError(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updatePassword = async (currentPassword: string, newPassword: string) => {
    if (!supabaseUser) {
      throw new Error('No user logged in');
    }

    setIsLoading(true);
    setError(null);
    
    try {
      // Verify current password by attempting to sign in
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: supabaseUser.email!,
        password: currentPassword
      });
      
      if (verifyError) {
        throw new Error('Password saat ini salah');
      }
      
      // Update password
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });
      
      if (error) {
        throw new Error(error.message);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Update password gagal';
      setError(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const sendEmailVerification = async () => {
    if (!supabaseUser) {
      throw new Error('No user logged in');
    }

    setIsLoading(true);
    setError(null);
    
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: supabaseUser.email!
      });
      
      if (error) {
        throw new Error(error.message);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Kirim email verifikasi gagal';
      setError(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updateEmail = async (newEmail: string, password: string) => {
    if (!supabaseUser) {
      throw new Error('No user logged in');
    }

    setIsLoading(true);
    setError(null);
    
    try {
      // Verify password first
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: supabaseUser.email!,
        password: password
      });
      
      if (verifyError) {
        throw new Error('Password salah');
      }
      
      // Update email
      const { error } = await supabase.auth.updateUser({
        email: newEmail
      });
      
      if (error) {
        throw new Error(error.message);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Update email gagal';
      setError(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Initialize auth state and listen for changes
  useEffect(() => {
    let mounted = true;

    // Get initial session
    const getInitialSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Error getting session:', error);
          setError(error.message);
        } else if (session && mounted) {
          setSession(session);
          setSupabaseUser(session.user);
          setUser(convertSupabaseUser(session.user));
        }
      } catch (error) {
        console.error('Session initialization error:', error);
        if (mounted) {
          setError('Failed to initialize session');
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return;

        console.log('Auth state changed:', event, session?.user?.email);
        
        setSession(session);
        setSupabaseUser(session?.user ?? null);
        setUser(session?.user ? convertSupabaseUser(session.user) : null);
        setIsLoading(false);
        
        // Clear errors on successful auth events
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
          setError(null);
        }
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const value: AuthContextType = {
    authState,
    login,
    register,
    logout,
    clearError,
    supabaseUser,
    session,
    updateProfile,
    updatePassword,
    sendEmailVerification,
    updateEmail,
  };

  return (
    <AuthContext.Provider value={value}>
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