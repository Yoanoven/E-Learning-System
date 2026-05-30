import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/components/auth-provider";
import { AppLayout } from "@/components/layout";
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";

// Admin
import AdminDashboard from "@/pages/admin-dashboard";
import AdminUsers from "@/pages/admin-users";
import AdminKelas from "@/pages/admin-kelas";
import AdminMapel from "@/pages/admin-mapel";

// Guru
import GuruDashboard from "@/pages/guru-dashboard";
import GuruMateri from "@/pages/guru-materi";
import GuruTugas from "@/pages/guru-tugas";
import GuruSubmissions from "@/pages/guru-submissions";
import GuruNilai from "@/pages/guru-nilai";

// Siswa
import SiswaDashboard from "@/pages/siswa-dashboard";
import SiswaMateri from "@/pages/siswa-materi";
import SiswaTugas from "@/pages/siswa-tugas";
import SiswaTugasDetail from "@/pages/siswa-tugas-detail";
import SiswaNilai from "@/pages/siswa-nilai";

// Shared
import ForumTopics from "@/pages/forum-topics";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

function ProtectedRoute({
  component: Component,
  allowedRoles,
}: {
  component: React.ComponentType;
  allowedRoles: string[];
}) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground">Memuat...</div>
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  if (!allowedRoles.includes(user.role)) {
    if (user.role === "admin") return <Redirect to="/admin" />;
    if (user.role === "guru") return <Redirect to="/guru" />;
    return <Redirect to="/siswa" />;
  }

  return (
    <AppLayout>
      <Component />
    </AppLayout>
  );
}

function RootRedirect() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground">Memuat...</div>
      </div>
    );
  }

  if (!user) return <Redirect to="/login" />;
  if (user.role === "admin") return <Redirect to="/admin" />;
  if (user.role === "guru") return <Redirect to="/guru" />;
  return <Redirect to="/siswa" />;
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />

      {/* Root — redirect based on session */}
      <Route path="/">
        {() => <RootRedirect />}
      </Route>

      {/* Admin Routes */}
      <Route path="/admin">
        {() => <ProtectedRoute component={AdminDashboard} allowedRoles={["admin"]} />}
      </Route>
      <Route path="/admin/users">
        {() => <ProtectedRoute component={AdminUsers} allowedRoles={["admin"]} />}
      </Route>
      <Route path="/admin/kelas">
        {() => <ProtectedRoute component={AdminKelas} allowedRoles={["admin"]} />}
      </Route>
      <Route path="/admin/mapel">
        {() => <ProtectedRoute component={AdminMapel} allowedRoles={["admin"]} />}
      </Route>

      {/* Guru Routes */}
      <Route path="/guru">
        {() => <ProtectedRoute component={GuruDashboard} allowedRoles={["guru", "admin"]} />}
      </Route>
      <Route path="/guru/materi">
        {() => <ProtectedRoute component={GuruMateri} allowedRoles={["guru", "admin"]} />}
      </Route>
      <Route path="/guru/tugas">
        {() => <ProtectedRoute component={GuruTugas} allowedRoles={["guru", "admin"]} />}
      </Route>
      <Route path="/guru/tugas/:id/submissions">
        {() => <ProtectedRoute component={GuruSubmissions} allowedRoles={["guru", "admin"]} />}
      </Route>
      <Route path="/guru/nilai">
        {() => <ProtectedRoute component={GuruNilai} allowedRoles={["guru", "admin"]} />}
      </Route>
      <Route path="/guru/forum">
        {() => <ProtectedRoute component={ForumTopics} allowedRoles={["guru", "admin"]} />}
      </Route>

      {/* Siswa Routes */}
      <Route path="/siswa">
        {() => <ProtectedRoute component={SiswaDashboard} allowedRoles={["siswa"]} />}
      </Route>
      <Route path="/siswa/materi">
        {() => <ProtectedRoute component={SiswaMateri} allowedRoles={["siswa"]} />}
      </Route>
      <Route path="/siswa/tugas">
        {() => <ProtectedRoute component={SiswaTugas} allowedRoles={["siswa"]} />}
      </Route>
      <Route path="/siswa/tugas/:id">
        {() => <ProtectedRoute component={SiswaTugasDetail} allowedRoles={["siswa"]} />}
      </Route>
      <Route path="/siswa/nilai">
        {() => <ProtectedRoute component={SiswaNilai} allowedRoles={["siswa"]} />}
      </Route>
      <Route path="/siswa/forum">
        {() => <ProtectedRoute component={ForumTopics} allowedRoles={["siswa"]} />}
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
