import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "./auth-provider";
import { useLogout, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, BookOpen, Users, LayoutDashboard, Book, CheckSquare, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: LayoutProps) {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const logoutMutation = useLogout();

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        setLocation("/login");
      },
    });
  };

  const adminLinks = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/kelas", label: "Kelas", icon: BookOpen },
    { href: "/admin/mapel", label: "Mata Pelajaran", icon: Book },
  ];

  const guruLinks = [
    { href: "/guru", label: "Dashboard", icon: LayoutDashboard },
    { href: "/guru/materi", label: "Materi", icon: BookOpen },
    { href: "/guru/tugas", label: "Tugas", icon: CheckSquare },
    { href: "/guru/nilai", label: "Nilai", icon: Book },
    { href: "/guru/forum", label: "Forum", icon: MessageSquare },
  ];

  const siswaLinks = [
    { href: "/siswa", label: "Dashboard", icon: LayoutDashboard },
    { href: "/siswa/materi", label: "Materi", icon: BookOpen },
    { href: "/siswa/tugas", label: "Tugas", icon: CheckSquare },
    { href: "/siswa/nilai", label: "Nilai", icon: Book },
    { href: "/siswa/forum", label: "Forum", icon: MessageSquare },
  ];

  const links = user?.role === "admin" ? adminLinks : user?.role === "guru" ? guruLinks : siswaLinks;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <aside className="w-64 flex-shrink-0 border-r bg-card flex flex-col">
        <div className="h-16 flex items-center px-6 border-b">
          <span className="text-xl font-bold text-primary">E-Learning</span>
        </div>
        <div className="flex-1 overflow-y-auto py-4">
          <nav className="space-y-1 px-3">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="flex items-center px-3 py-2 text-sm font-medium rounded-md hover:bg-muted text-muted-foreground hover:text-foreground">
                <link.icon className="mr-3 h-5 w-5" />
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="p-4 border-t">
          <div className="flex items-center space-x-3 mb-4">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{user?.nama}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.role}</p>
            </div>
          </div>
          <Button variant="outline" className="w-full justify-start" onClick={handleLogout} disabled={logoutMutation.isPending}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b bg-card flex items-center px-6 justify-between">
          <h1 className="text-lg font-semibold">{user?.role === "admin" ? "Admin Panel" : user?.role === "guru" ? "Guru Panel" : "Siswa Panel"}</h1>
        </header>
        <div className="flex-1 overflow-y-auto p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
