"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import apiService from "../services/api";

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  picture?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  loginCredentials: (email: string, password: string) => Promise<void>;
  signupCredentials: (email: string, password: string, name: string) => Promise<void>;
  loginWithGoogleToken: (idToken: string) => Promise<void>;
  loginMock: (email: string, name: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check if token exists in localStorage on startup
    const storedToken = localStorage.getItem("travelcopilot_token");
    if (storedToken) {
      setToken(storedToken);
      apiService
        .getMe(storedToken)
        .then((res) => {
          setUser(res.user);
        })
        .catch(() => {
          // Token expired or invalid
          localStorage.removeItem("travelcopilot_token");
          setToken(null);
          setUser(null);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const loginCredentials = async (email: string, password: string) => {
    setLoading(true);
    try {
      const data = await apiService.login(email, password);
      localStorage.setItem("travelcopilot_token", data.token);
      setToken(data.token);
      setUser(data.user);
      router.push("/dashboard");
    } catch (error) {
      console.error("Login credentials failed:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signupCredentials = async (email: string, password: string, name: string) => {
    setLoading(true);
    try {
      const data = await apiService.signup(email, password, name);
      localStorage.setItem("travelcopilot_token", data.token);
      setToken(data.token);
      setUser(data.user);
      router.push("/dashboard");
    } catch (error) {
      console.error("Signup credentials failed:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogleToken = async (idToken: string) => {
    setLoading(true);
    try {
      const data = await apiService.loginWithGoogle(idToken);
      localStorage.setItem("travelcopilot_token", data.token);
      setToken(data.token);
      setUser(data.user);
      router.push("/dashboard");
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const loginMock = async (email: string, name: string) => {
    const cleanEmail = email.trim() || "waseem@example.com";
    const cleanName = name.trim() || "Waseem Ahmed";
    const mockToken = `mock_token_${cleanEmail}_${cleanName}`;
    await loginWithGoogleToken(mockToken);
  };

  const logout = () => {
    localStorage.removeItem("travelcopilot_token");
    setToken(null);
    setUser(null);
    router.push("/");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!token,
        loginCredentials,
        signupCredentials,
        loginWithGoogleToken,
        loginMock,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
