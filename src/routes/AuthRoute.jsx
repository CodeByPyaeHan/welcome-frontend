import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

const AuthRoute = ({ children }) => {
  const { isAuthenticated, hasCheckedAuth } = useAuth();

  if (!hasCheckedAuth) return null;

  if (isAuthenticated) {
    return <Navigate to="/user" replace />;
  }
  return children;
};

export default AuthRoute;
