import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

/**
 * Allows ADMIN and SUBADMIN. The admin layout uses this so both roles can
 * reach the pages they own; admin-only pages are wrapped in AdminRoute.
 */
const ManagerRoute = ({ children }) => {
  const { user, isAuthenticated, hasCheckedAuth } = useAuth();

  if (!hasCheckedAuth) return null;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== "ADMIN" && user?.role !== "SUBADMIN") {
    return <Navigate to="/user" replace />;
  }

  return children;
};

export default ManagerRoute;
