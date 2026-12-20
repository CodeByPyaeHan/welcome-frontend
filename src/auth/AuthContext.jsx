import { createContext, useReducer, useEffect } from "react";
import { authReducer, initialState } from "./authReducer";
import { authAPI, userAPI } from "../services/api";

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await userAPI.me();
        dispatch({ type: "SET_USER", payload: res.result });
      } catch {
        // Not signed in (or the server is unavailable); the guards handle it.
      } finally {
        dispatch({ type: "AUTH_CHECKED" });
      }
    };
    checkAuth();
  }, []);

  // Any API call that receives a 401 outside the auth flow clears the session
  // so the guarded routes send the user back to the login page.
  useEffect(() => {
    const onUnauthorized = () => dispatch({ type: "LOGOUT" });
    window.addEventListener("auth:unauthorized", onUnauthorized);
    return () =>
      window.removeEventListener("auth:unauthorized", onUnauthorized);
  }, []);
  const login = (userData) => {
    dispatch({
      type: "LOGIN_SUCCESS",
      payload: userData,
    });
  };
  const refreshMe = async () => {
    const res = await userAPI.me();
    dispatch({ type: "SET_USER", payload: res.result });
  };

  const verifyOtp = async (userData) => {
    if (userData) {
      dispatch({ type: "SET_USER", payload: userData });
      return userData;
    }
    try {
      const res = await userAPI.me();
      dispatch({ type: "SET_USER", payload: res.result });
      return res.result;
    } catch {
      dispatch({ type: "OTP_SUCCESS" });
      return null;
    }
  };
  const setUser = (partialUser) => {
    dispatch({
      type: "UPDATE_USER",
      payload: partialUser,
    });
  };
  const logout = async () => {
    try {
      await authAPI.logout();
    } catch {
      // The local session is cleared even if the server call fails.
    } finally {
      dispatch({ type: "LOGOUT" });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        verifyOtp,
        logout,
        setUser,
        refreshMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};