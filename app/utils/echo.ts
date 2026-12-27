"use client";

import Echo from "laravel-echo";
import Pusher from "pusher-js";
import { getBackendApiUrl, getStoredToken } from "./auth";
import { API_ENDPOINTS } from "../constants/endpoints";

declare global {
  interface Window {
    Pusher?: typeof Pusher;
  }
}

let echoInstance: Echo<"pusher"> | null = null;
let echoToken: string | null = null;

/**
 * Returns a shared Laravel Echo (Pusher) client for real-time chat events.
 * Returns null when NEXT_PUBLIC_PUSHER_APP_KEY is not configured or on the server.
 */
export const getEchoClient = (): Echo<"pusher"> | null => {
  if (typeof window === "undefined") return null;

  const key = process.env.NEXT_PUBLIC_PUSHER_APP_KEY;
  if (!key) return null;

  const token = getStoredToken();
  if (!token) return null;

  // Recreate the client if the auth token changed (e.g., user switched accounts).
  if (echoInstance && echoToken === token) {
    return echoInstance;
  }

  if (echoInstance) {
    echoInstance.disconnect();
    echoInstance = null;
  }

  window.Pusher = Pusher;

  const baseUrl = getBackendApiUrl();
  const authPath =
    process.env.NEXT_PUBLIC_PUSHER_AUTH_ENDPOINT || API_ENDPOINTS.CHAT.BROADCASTING_AUTH;
  const authEndpoint = authPath.startsWith("http") ? authPath : `${baseUrl}${authPath}`;

  echoInstance = new Echo({
    broadcaster: "pusher",
    key,
    cluster: process.env.NEXT_PUBLIC_PUSHER_APP_CLUSTER || "mt1",
    forceTLS: (process.env.NEXT_PUBLIC_PUSHER_FORCE_TLS ?? "true") !== "false",
    authEndpoint,
    auth: {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    },
  });
  echoToken = token;

  return echoInstance;
};

/**
 * Disconnects and clears the cached Echo instance (call on logout).
 */
export const disconnectEcho = (): void => {
  if (echoInstance) {
    echoInstance.disconnect();
    echoInstance = null;
  }
  echoToken = null;
};
