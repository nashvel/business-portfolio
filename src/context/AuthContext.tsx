import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { User } from '@supabase/supabase-js';

const ALLOWED_EMAILS = ['nash.backup21@gmail.com'];
const ALLOWED_USERNAMES = ['nashvel'];

interface AuthContextType {
  user: User | null;
  loading: boolean;
  accessDenied: boolean;
  signInWithGitHub: () => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const isAllowedUser = (user: User | null): boolean => {
  if (!user) return false;
  
  const email = user.email?.toLowerCase() || '';
  if (ALLOWED_EMAILS.includes(email)) return true;
  
  const username = (
    user.user_metadata?.user_name || 
    user.user_metadata?.preferred_username || 
    ''
  ).toLowerCase();
  if (ALLOWED_USERNAMES.includes(username)) return true;
  
  return false;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    const initAuth = async () => {
      const { data: { session } } = await supabase!.auth.getSession();
      
      if (session?.user && !isAllowedUser(session.user)) {
        await supabase!.auth.signOut();
        setUser(null);
        setAccessDenied(true);
      } else {
        setUser(session?.user ?? null);
        setAccessDenied(false);
      }
      setLoading(false);
    };

    const timer = setTimeout(initAuth, 100);

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        if (!isAllowedUser(session.user)) {
          await supabase!.auth.signOut();
          setUser(null);
          setAccessDenied(true);
        } else {
          setUser(session.user);
          setAccessDenied(false);
        }
        setLoading(false);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setLoading(false);
      } else if (event === 'TOKEN_REFRESHED' && session?.user) {
        setUser(session.user);
      }
    });

    return () => {
      clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, []);

  const signInWithGitHub = async () => {
    if (!supabase) return { error: new Error('Supabase not configured') };
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: { 
        redirectTo: `${window.location.origin}/auth`,
        skipBrowserRedirect: false
      }
    });
    return { error };
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, loading, accessDenied, signInWithGitHub, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
