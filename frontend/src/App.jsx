import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Toast from "./components/Toast";
import { useAuth } from "./context/AuthContext";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import UserDetail from "./pages/UserDetail";
import UserForm from "./pages/UserForm";
import UserList from "./pages/UserList";

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <>
      <Toast />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="usuarios" element={<UserList />} />
          <Route path="usuarios/nuevo" element={<UserForm />} />
          <Route path="usuarios/:id" element={<UserDetail />} />
          <Route path="usuarios/:id/editar" element={<UserForm />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
