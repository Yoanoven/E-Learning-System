import { createContext, useContext, useEffect, ReactNode } from "react";
import { useGetMe, AuthUser } from "@workspace/api-client-react";
import { useLocation } from "wouter";

interface AuthContextType {
  user: AuthUser | null | undefined;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: undefined,
  isLoading: true,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useLocation();
  const { data: user, isLoading, error } = useGetMe({
    query: {
      retry: false,
      staleTime: 30_000,
    },
  });

  useEffect(() => {
    if (isLoading) return;

    const onPublicPage = location === "/login" || location === "/";

    if (error && !onPublicPage) {
      setLocation("/login");
    }
  }, [user, isLoading, error, location, setLocation]);

  return (
    <AuthContext.Provider value={{ user: user ?? null, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
