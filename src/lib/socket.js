import { io } from "socket.io-client";
import { useAuthStore } from "../store/authStore.js";

// Same server as the REST API (VITE_API_BASE_URL without the /api suffix).
// Same env var and same fallback as api/axios.js, so REST and socket can never point to different servers.
const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/";
if (!import.meta.env.VITE_API_BASE_URL && import.meta.env.PROD) {
  // eslint-disable-next-line no-console
  console.error(
    "VITE_API_BASE_URL is not set in this production build. API and realtime will not reach the server.",
  );
}
const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL || API_BASE.replace(/\/api\/?$/, "");

let socket = null;

export function getSocket() {
  if (socket) return socket;
  socket = io(SOCKET_URL, {
    // Function form: every (re)connect sends the CURRENT access token.
    // (Previously the token was fixed once; after it expired in 15 min
    // reconnects failed.)
    auth: (cb) => cb({ token: useAuthStore.getState().accessToken }),
    autoConnect: true,
  });
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
