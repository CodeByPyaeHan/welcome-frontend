import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

const UserRoute = ({ children }) => {
  const { hasCheckedAuth, isAuthenticated } = useAuth();
  if (!hasCheckedAuth) return null;
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

export default UserRoute;
