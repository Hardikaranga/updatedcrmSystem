import { useSelector, useDispatch } from "react-redux";
import { useCallback } from "react";
import { logout as logoutThunk } from "../features/auth/authSlice";

export function useAuth() {
  const dispatch = useDispatch();
  const { user, status, error, isBootstrapping } = useSelector((state) => state.auth);

  const doLogout = useCallback(() => dispatch(logoutThunk()), [dispatch]);

  return {
    user,
    isAuthenticated: !!user,
    role: user?.role || null,
    status,
    error,
    isBootstrapping,
    logout: doLogout,
  };
}
