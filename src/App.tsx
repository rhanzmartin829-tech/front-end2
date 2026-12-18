import { useEffect } from "react";
import { useAuth } from "./context/AuthContext";
import { useView } from "./hooks/useView";
import Layout from "./components/Layout";
import AdminDashboard from "./pages/AdminDashboard";
import AuthPage from "./pages/AuthPage";
import Profile from "./pages/Profile";
import UserDashboard from "./pages/UserDashboard";
import Users from "./pages/Users";

// The "traffic cop": decides which page to show.
//   checking saved login -> loading screen
//   not logged in        -> login / register page
//   logged in            -> Layout (top bar + tabs) with the chosen tab:
//        Dashboard  -> admin overview, or the normal-user overview
//        Users      -> user management (admins only)
//        My profile -> your own details
export default function App() {
  const { user, loading, canManageUsers } = useAuth();
  const { view: requested, navigate, reset } = useView();

  // After logout, forget the open tab so the next login starts on the dashboard.
  useEffect(() => {
    if (!loading && !user) reset();
  }, [loading, user, reset]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">Loading...</div>
    );
  }
  if (!user) return <AuthPage />;

  // Normal users can never open the Users tab, even by typing #users in the address bar.
  const view = requested === "users" && !canManageUsers ? "dashboard" : requested;

  return (
    <Layout view={view} onNavigate={navigate}>
      {view === "dashboard" &&
        (canManageUsers ? <AdminDashboard onNavigate={navigate} /> : <UserDashboard onNavigate={navigate} />)}
      {view === "users" && <Users />}
      {view === "profile" && <Profile />}
    </Layout>
  );
}
