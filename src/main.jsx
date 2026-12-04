import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App.jsx";
import { useAuthStore } from "./store/authStore.js";
import "./index.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
});

// Previous user's data must never show for the next user: clear the whole query cache
// whenever the logged-in user changes (login, logout, clearSession, expired session).
const userKey = (u) => u?._id || u?.id || u?.email || null;
useAuthStore.subscribe((state, prev) => {
  if (userKey(state.user) !== userKey(prev.user)) queryClient.clear();
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
);
