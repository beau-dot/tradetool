import { trpc } from "@/providers/trpc";
import { useCallback, useMemo } from "react";

export type AuthUser = {
  id: number;
  email: string;
  name: string | null;
  role: string;
  avatar: string | null;
};

export function useAuth() {
  const utils = trpc.useUtils();

  const {
    data: user,
    isLoading,
  } = trpc.localAuth.me.useQuery(undefined, {
    staleTime: 1000 * 60 * 5,
    retry: false,
    // Gracefully handle when API is unavailable (static hosting)
    meta: { errorHandler: () => {} },
  });

  // Check for local auth token
  const hasToken = typeof window !== 'undefined' && !!localStorage.getItem("tradetool_auth_token");

  const logout = useCallback(() => {
    localStorage.removeItem("tradetool_auth_token");
    utils.invalidate();
    window.location.reload();
  }, [utils]);

  return useMemo(
    () => ({
      user: (user as AuthUser | null) ?? null,
      isAuthenticated: !!user,
      isLoading: isLoading && hasToken,
      isAdmin: user?.role === "admin",
      logout,
    }),
    [user, isLoading, hasToken, logout]
  );
}
