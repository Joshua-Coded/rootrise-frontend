"use client";

import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { api, ApiError, Profile, RegisterInput } from "@/lib/api";

// context/AuthContext.tsx - the signed-in RootRise account, shared by every page

const TOKEN_KEY = 'rootrise_token';

interface AuthState {
  token: string | null;
  profile: Profile | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<Profile>;
  register: (input: RegisterInput) => Promise<string>;
  logout: () => void;
  refresh: () => Promise<void>;
  setProfile: (profile: Profile) => void;
}

const AuthContext = createContext<AuthState | null>(null);

const readToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

const writeToken = (token: string | null) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Storage blocked: the session lasts until the tab closes
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadProfile = useCallback(async (currentToken: string | null) => {
    if (!currentToken) {
      setProfile(null);
      return;
    }
    try {
      setProfile(await api.me(currentToken));
    } catch (error) {
      // An expired or invalid token signs the user out; a network error keeps them signed in
      if (error instanceof ApiError && error.status === 401) {
        writeToken(null);
        setToken(null);
      }
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    const stored = readToken();
    setToken(stored);
    loadProfile(stored).finally(() => setIsLoading(false));
  }, [loadProfile]);

  const login = async (email: string, password: string) => {
    const { access_token, user } = await api.login(email, password);
    writeToken(access_token);
    setToken(access_token);
    setProfile(user);
    return user;
  };

  const register = async (input: RegisterInput) => {
    const { message } = await api.register(input);
    await login(input.email, input.password);
    return message;
  };

  const logout = () => {
    writeToken(null);
    setToken(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{ token, profile, isLoading, login, register, logout, refresh: () => loadProfile(token), setProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
