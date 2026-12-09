import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { forgetDeviceOnSignOut } from '../utils/push.js';

const AuthContext = createContext({ user: null, profile: null, loading: false, live: false });

/** Pet owner sign-in for the clinic website (accounts live in VETFLOW's database). */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(Boolean(supabase));

  useEffect(() => {
    if (!supabase) return undefined;
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setLoading(false); });
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === 'PASSWORD_RECOVERY' && window.location.pathname !== '/account/password') {
        window.location.assign('/account/password');
      }
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const user = session?.user ?? null;
  useEffect(() => {
    if (!user) { setProfile(null); return; }
    supabase.from('profiles').select('id, full_name, phone').eq('id', user.id).maybeSingle()
      .then(({ data }) => setProfile(data));
  }, [user]);

  const value = useMemo(() => ({
    live: Boolean(supabase),
    user, profile, loading,
    signIn: (email, password) => supabase.auth.signInWithPassword({ email, password }),
    signUp: (email, password, metadata) => supabase.auth.signUp({
      email, password, options: { data: metadata, emailRedirectTo: `${window.location.origin}/account` },
    }),
    sendPasswordReset: (email) => supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/account/password` }),
    updatePassword: (password) => supabase.auth.updateUser({ password }),
    // A signed-out phone stops getting this owner's notifications.
    signOut: async () => { await forgetDeviceOnSignOut(); return supabase.auth.signOut(); },
  }), [user, profile, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
