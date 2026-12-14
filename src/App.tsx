import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Component, useEffect, useState, type ErrorInfo, type ReactNode } from "react";
import { Toaster } from "sonner";
import { Button } from "@/components/ui/Button";
import { APP_NAME } from "@/constants";
import { ChatShell } from "@/features/ChatShell";
import { ForgotPasswordPage } from "@/features/auth/ForgotPasswordPage";
import { LoginPage } from "@/features/auth/LoginPage";
import { RegisterPage } from "@/features/auth/RegisterPage";
import { navigateReplace, useRoute, type RoutePath } from "@/lib/router";
import { useAuthStore } from "@/stores/authStore";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useTheme } from "@/hooks/useTheme";

function Redirect({ to }: { to: RoutePath }) {
  useEffect(() => navigateReplace(to), [to]);
  return null;
}

/** Route table + auth guard: guests see auth pages, signed-in users see the chat. */
function Routes() {
  const route = useRoute();
  const authed = useAuthStore((s) => s.session !== null);

  if (authed) return route === "/chat" ? <ChatShell /> : <Redirect to="/chat" />;

  switch (route) {
    case "/login":
      return <LoginPage />;
    case "/register":
      return <RegisterPage />;
    case "/forgot-password":
      return <ForgotPasswordPage />;
    default:
      return <Redirect to="/login" />;
  }
}

interface BoundaryState {
  error: Error | null;
}

/** Last-resort UI so a render error never leaves the user with a blank page. */
class ErrorBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[Lumora] Render error:", error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="chat-surface flex h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        <span className="text-4xl">🫠</span>
        <h1 className="text-xl font-semibold text-ink">Something went wrong</h1>
        <p className="max-w-sm text-sm text-muted">
          {APP_NAME} hit an unexpected error. Reloading usually fixes it — your chats are stored locally and won&apos;t
          be lost.
        </p>
        <Button onClick={() => window.location.reload()}>Reload {APP_NAME}</Button>
      </div>
    );
  }
}

export default function App() {
  const theme = useTheme();
  const compact = useMediaQuery("(max-width: 767px)");
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: false, refetchOnWindowFocus: false },
          mutations: { retry: false },
        },
      }),
  );

  return (
    <ErrorBoundary>
      <QueryClientProvider client={client}>
        <Routes />
        <Toaster
          theme={theme}
          // On phones the chat header lives at the top, so toasts drop below it.
          position={compact ? "top-center" : "top-right"}
          offset={{ top: compact ? 76 : 16, right: 16, bottom: 16, left: compact ? 16 : 16 }}
          mobileOffset={{ top: 76, left: 12, right: 12, bottom: 12 }}
          closeButton={!compact}
          richColors={false}
          toastOptions={{
            style: {
              background: "var(--elevated)",
              color: "var(--ink)",
              border: "1px solid var(--line)",
              boxShadow: "0 18px 40px -18px rgba(2, 6, 23, 0.65)",
            },
          }}
        />
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
