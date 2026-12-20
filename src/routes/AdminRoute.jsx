import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

const AdminRoute = ({ children }) => {
  const { user, isAuthenticated, hasCheckedAuth } = useAuth();

  // Wait for the initial /user/me check before deciding, otherwise a page
  // refresh bounces a signed-in admin to the login screen.
  if (!hasCheckedAuth) return null;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== "ADMIN") {
    return <Navigate to="/user" replace />;
  }

  return children;
};

export default AdminRoute;
