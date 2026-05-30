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
    },
  });

  useEffect(() => {
    if (!isLoading) {
      if (error && location !== "/login") {
        setLocation("/login");
      } else if (user && location === "/login") {
        if (user.role === "admin") setLocation("/admin");
        else if (user.role === "guru") setLocation("/guru");
        else if (user.role === "siswa") setLocation("/siswa");
      }
    }
  }, [user, isLoading, error, location, setLocation]);

  return (
    <AuthContext.Provider value={{ user, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
