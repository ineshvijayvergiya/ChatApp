import { useEffect } from "react";
import { useAuth } from "@clerk/clerk-expo";
import { useQueryClient } from "@tanstack/react-query";
import { useSocketStore } from "@/lib/sockets";
import * as Sentry from "@sentry/react-native";

export default function SocketConnection() {
  const { getToken, userId, isSignedIn } = useAuth();
  const queryClient = useQueryClient();
  const { connect, disconnect } = useSocketStore();

  useEffect(() => {
    let isMounted = true;

    async function initSocket() {
      if (isSignedIn && userId) {
        try {
          const token = await getToken();
          if (token && isMounted) {
            connect(token, queryClient);
          }
        } catch (error) {
          console.error("Error getting token for socket:", error);
          Sentry.logger.error("Socket token acquisition failed", { error: String(error) });
        }
      } else {
        disconnect();
      }
    }

    initSocket();

    return () => {
      isMounted = false;
    };
  }, [isSignedIn, userId, getToken, queryClient, connect, disconnect]);

  return null;
}