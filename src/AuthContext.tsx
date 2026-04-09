import React, { createContext, useContext, useEffect, useState } from 'react';
import { UserProfile } from './types';

interface AuthContextType {
  user: { uid: string; email: string } | null;
  profile: UserProfile | null;
  loading: boolean;
  isAuthReady: boolean;
  login: (email: string) => Promise<void>;
  logout: () => void;
  updateRole: (role: any) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  isAuthReady: false,
  login: async () => {},
  logout: () => {},
  updateRole: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    console.log("AuthContext: Initializing...");
    const savedProfile = localStorage.getItem('educred_profile');
    if (savedProfile) {
      console.log("AuthContext: Found saved profile", JSON.parse(savedProfile).email);
      setProfile(JSON.parse(savedProfile));
    } else {
      console.log("AuthContext: No saved profile found");
    }
    setLoading(false);
    setIsAuthReady(true);
    console.log("AuthContext: Initialization complete");
  }, []);

  const login = async (email: string) => {
    console.log("AuthContext: Starting login for", email);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      console.log("AuthContext: Login response status:", res.status);
      const data = await res.json();
      console.log("AuthContext: Login data received:", data);
      setProfile(data);
      localStorage.setItem('educred_profile', JSON.stringify(data));
    } catch (error) {
      console.error("AuthContext: Login failed:", error);
    } finally {
      setLoading(false);
      console.log("AuthContext: Login process finished, loading set to false");
    }
  };

  const logout = () => {
    console.log("AuthContext: Logging out");
    setProfile(null);
    localStorage.removeItem('educred_profile');
  };

  const updateRole = async (role: any) => {
    if (!profile) return;
    try {
      const res = await fetch('/api/users/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: profile.uid, role }),
      });
      const data = await res.json();
      setProfile(data);
      localStorage.setItem('educred_profile', JSON.stringify(data));
    } catch (error) {
      console.error("Update role failed:", error);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user: profile ? { uid: profile.uid, email: profile.email } : null, 
      profile, 
      loading, 
      isAuthReady,
      login,
      logout,
      updateRole
    }}>
      {children}
    </AuthContext.Provider>
  );
};
