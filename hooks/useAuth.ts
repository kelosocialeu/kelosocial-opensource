"use client";
import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/components/providers/AuthProvider";
import * as authService from "@/services/auth.service";
import type { LoginCredentials } from "@/types/auth";

export function useAuth() {
  const router = useRouter();
  const { refreshSession, logout: logoutContext } = useAuthContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(async (credentials: LoginCredentials, options?: { redirect?: boolean }) => {
    setLoading(true);
    setError(null);
    try {
      await authService.login(credentials);
      refreshSession();
      if (options?.redirect !== false) router.replace("/feed");
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur inconnue est survenue.");
      return false;
    } finally {
      setLoading(false);
    }
  }, [refreshSession, router]);

  const logout = useCallback(() => {
    logoutContext();
    router.replace("/login");
  }, [logoutContext, router]);

  return { login, logout, loading, error };
}
