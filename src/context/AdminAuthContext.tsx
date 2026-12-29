"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export interface AdminUser {
  id: string;
  email: string;
  role: string;
  name: string;
}

interface AdminAuthContextType {
  user: AdminUser | null;
  loading: boolean;
  loginWithCode: (securityCode: string) => Promise<{ success: boolean; error?: string }>;
  changeSecurityCode: (
    currentCode: string,
    newCode: string
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

const ADMIN_STORAGE_KEY = "ingram_admin_session_v2";

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    try {
      const savedSession = localStorage.getItem(ADMIN_STORAGE_KEY);
      if (savedSession) {
        const parsed = JSON.parse(savedSession);
        if (parsed?.id) {
          setUser(parsed);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  const loginWithCode = async (
    securityCode: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch("/api/auth/security-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", code: securityCode }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        const adminUser: AdminUser = {
          id: "admin-master-001",
          email: "admin@ingram.co.tz",
          role: "super_admin",
          name: "Ingram Administrator",
        };
        setUser(adminUser);
        localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(adminUser));
        return { success: true };
      }

      return {
        success: false,
        error: data.error || "Invalid security code. Access denied.",
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || "Unable to verify security code.",
      };
    }
  };

  const changeSecurityCode = async (
    currentCode: string,
    newCode: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch("/api/auth/security-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "change", currentCode, newCode }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        return { success: true };
      }

      return {
        success: false,
        error: data.error || "Failed to update security code.",
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || "An unexpected error occurred.",
      };
    }
  };

  const logout = async () => {
    setUser(null);
    localStorage.removeItem(ADMIN_STORAGE_KEY);
    router.push("/admin/login");
  };

  return (
    <AdminAuthContext.Provider
      value={{
        user,
        loading,
        loginWithCode,
        changeSecurityCode,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  }
  return context;
}
