import { useAuth } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";
import { getAdminAccess } from "@/api/admin.api";

export const useAdminAccess = () => {
  const { getToken, isLoaded, isSignedIn, sessionId } = useAuth();

  const access = useQuery({
    queryKey: ["admin-access", sessionId],
    enabled: Boolean(isLoaded && isSignedIn && sessionId),
    queryFn: async ({ signal }) => {
      const token = await getToken();
      if (!token) throw new Error("No active session");

      return getAdminAccess(token, signal);
    },
    retry: false,
  });

  return {
    ...access,
    isAdmin: Boolean(isSignedIn && access.isSuccess && access.data),
  };
};
