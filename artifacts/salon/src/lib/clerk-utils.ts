import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@clerk/react";

export function ClerkQueryClientCacheInvalidator() {
  const { sessionId } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!sessionId) {
      queryClient.clear();
    }
  }, [sessionId, queryClient]);

  return null;
}
