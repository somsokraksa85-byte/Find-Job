import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";
import toast from "react-hot-toast";
import authService from "../services/auth";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState(null);

  // ================================================================
  // LOGOUT - Defined first
  // ================================================================
  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setUser(null);
      setToken(null);
      setIsAuthenticated(false);
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      toast.success("បានចាកចេញ");
    }
  }, []);

  // ================================================================
  // INITIALIZE AUTH
  // ================================================================
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedToken = localStorage.getItem("token");
        const storedUser = localStorage.getItem("user");

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
          setIsAuthenticated(true);

          try {
            const response = await authService.getUser();
            setUser(response.data);
            localStorage.setItem("user", JSON.stringify(response.data));
          } catch (error) {
            // Only logout if token is explicitly rejected by the backend with 401
            if (error.response?.status === 401) {
              await logout();
            } else {
              console.warn("Backend server not reachable or network error:", error.message);
            }
          }
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, [logout]);

  // ================================================================
  // REGISTER
  // ================================================================
  const register = useCallback(async (userData) => {
    try {
      const response = await authService.register(userData);
      const { user: newUser, token: newToken } = response.data;

      setUser(newUser);
      setToken(newToken);
      setIsAuthenticated(true);
      localStorage.setItem("token", newToken);
      localStorage.setItem("user", JSON.stringify(newUser));

      toast.success("បានបង្កើតគណនី!");
      return { success: true, user: newUser };
    } catch (error) {
      const message = error.message || "មិនអាចបង្កើតគណនីបានទេ";
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  // ================================================================
  // LOGIN - Make sure this is defined
  // ================================================================
  const login = useCallback(async (email, password) => {
    try {
      const response = await authService.login({ email, password });
      const { user: loggedInUser, token: newToken } = response.data;

      setUser(loggedInUser);
      setToken(newToken);
      setIsAuthenticated(true);
      localStorage.setItem("token", newToken);
      localStorage.setItem("user", JSON.stringify(loggedInUser));

      toast.success(`សួស្តី ${loggedInUser.name}!`);
      return { success: true, user: loggedInUser };
    } catch (error) {
      const message =
        error.message === "Invalid login credentials"
          ? "អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ"
          : error.message || "មិនអាចចូលប្រើបានទេ";
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  // ================================================================
  // FETCH USER
  // ================================================================
  const fetchUser = useCallback(async () => {
    try {
      const response = await authService.getUser();
      const userData = response.data;
      setUser(userData);
      localStorage.setItem("user", JSON.stringify(userData));
      return userData;
    } catch (error) {
      console.error("Error fetching user:", error);
      return null;
    }
  }, []);

  // ================================================================
  // UPDATE PROFILE
  // ================================================================
  const updateProfile = useCallback(async (profileData) => {
    try {
      const response = await authService.updateProfile(profileData);
      const updatedUser = response.data;
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
      toast.success("បានរក្សាទុកព័ត៌មាន!");
      return { success: true, user: updatedUser };
    } catch (error) {
      const message = error.message || "Failed to update profile.";
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  // ================================================================
  // CHANGE PASSWORD
  // ================================================================
  const changePassword = useCallback(async (passwordData) => {
    try {
      await authService.changePassword(passwordData);
      toast.success("បានប្តូរពាក្យសម្ងាត់!");
      return { success: true };
    } catch (error) {
      const message = error.message || "Failed to change password.";
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  // ================================================================
  // FORGOT PASSWORD
  // ================================================================
  const forgotPassword = useCallback(async (email) => {
    try {
      await authService.forgotPassword({ email });
      toast.success("Password reset link sent to your email.");
      return { success: true };
    } catch (error) {
      const message = error.message || "Failed to send reset link.";
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  // ================================================================
  // RESET PASSWORD
  // ================================================================
  const resetPassword = useCallback(async (resetData) => {
    try {
      await authService.resetPassword(resetData);
      toast.success("Password reset successfully! Please login.");
      return { success: true };
    } catch (error) {
      const message = error.message || "Failed to reset password.";
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  // ================================================================
  // CONTEXT VALUE - Make sure login is included
  // ================================================================
  const value = {
    user,
    setUser,
    loading,
    isAuthenticated,
    token,
    register,
    login, // ← Make sure this is here
    logout,
    fetchUser,
    updateProfile,
    changePassword,
    forgotPassword,
    resetPassword,
    isAdmin: user?.role === "admin",
    isEmployer: user?.role === "employer",
    isSeeker: user?.role === "seeker",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
