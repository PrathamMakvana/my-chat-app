import { useState } from "react";
import { registerUser, loginWithUsername, logoutUser } from "../firebase/auth";

export const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const register = async (email, username, password) => {
    setLoading(true);
    setError(null);

    const result = await registerUser(email, username, password);

    setLoading(false);
    if (!result.success) {
      setError(result.error);
      return { success: false, error: result.error };
    }

    return { success: true };
  };

  const login = async (username, password) => {
    setLoading(true);
    setError(null);

    const result = await loginWithUsername(username, password);
    console.log("🚀result --->", result);

    setLoading(false);
    if (!result.success) {
      setError(result.error);
      return { success: false, error: result.error };
    }

    return { success: true };
  };

  const logout = async () => {
    setLoading(true);
    const result = await logoutUser();
    setLoading(false);
    return result;
  };

  return {
    register,
    login,
    logout,
    loading,
    error,
    clearError: () => setError(null),
  };
};
