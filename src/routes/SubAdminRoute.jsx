import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

const SubAdminRoute = ({ children }) => {
  const { user, isAuthenticated, hasCheckedAuth } = useAuth();

  if (!hasCheckedAuth) return null;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== "SUBADMIN") {
    return <Navigate to="/user" replace />;
  }

  return children;
};

export default SubAdminRoute;
