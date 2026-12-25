import api from "./api";

/**
 * Authentication Service
 * Handles all authentication-related API calls
 */
const authService = {
  /**
   * Register a new user
   * @param {Object} data - User registration data
   * @param {string} data.name - Full name
   * @param {string} data.email - Email address
   * @param {string} data.password - Password
   * @param {string} data.password_confirmation - Password confirmation
   * @param {string} data.role - User role (seeker/employer)
   * @param {string} data.phone - Phone number (optional)
   * @returns {Promise} - API response
   */
  register: async (data) => {
    try {
      const response = await api.post("/auth/register", data);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Login user
   * @param {Object} data - Login credentials
   * @param {string} data.email - Email address
   * @param {string} data.password - Password
   * @returns {Promise} - API response with token and user data
   */
  login: async (data) => {
    try {
      const response = await api.post("/auth/login", data);
      const { token, user } = response.data.data;

      // Store token and user in localStorage
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Logout user
   * @returns {Promise} - API response
   */
  logout: async () => {
    try {
      const response = await api.post("/auth/logout");

      // Clear localStorage
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      return response.data;
    } catch (error) {
      // Clear localStorage even if API call fails
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      throw error.response?.data || error;
    }
  },

  /**
   * Get current authenticated user
   * @returns {Promise} - API response with user data
   */
  getUser: async () => {
    try {
      const response = await api.get("/auth/user");
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Change user password
   * @param {Object} data - Password change data
   * @param {string} data.current_password - Current password
   * @param {string} data.new_password - New password
   * @param {string} data.new_password_confirmation - New password confirmation
   * @returns {Promise} - API response
   */
  changePassword: async (data) => {
    try {
      const response = await api.post("/auth/change-password", data);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Send password reset link
   * @param {Object} data - Email data
   * @param {string} data.email - Email address
   * @returns {Promise} - API response
   */
  forgotPassword: async (data) => {
    try {
      const response = await api.post("/auth/forgot-password", data);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Reset password with token
   * @param {Object} data - Reset password data
   * @param {string} data.token - Reset token
   * @param {string} data.email - Email address
   * @param {string} data.password - New password
   * @param {string} data.password_confirmation - Password confirmation
   * @returns {Promise} - API response
   */
  resetPassword: async (data) => {
    try {
      const response = await api.post("/auth/reset-password", data);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Verify email address
   * @param {string} id - User ID
   * @param {string} hash - Verification hash
   * @returns {Promise} - API response
   */
  verifyEmail: async (id, hash) => {
    try {
      const response = await api.get(`/auth/verify-email/${id}/${hash}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Resend verification email
   * @returns {Promise} - API response
   */
  resendVerification: async () => {
    try {
      const response = await api.post("/auth/resend-verification");
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Update user profile
   * @param {Object} data - Profile data
   * @param {string} data.name - Full name
   * @param {string} data.phone - Phone number
   * @param {string} data.avatar - Avatar URL (optional)
   * @returns {Promise} - API response with updated user data
   */
  updateProfile: async (data) => {
    try {
      const response = await api.put("/auth/profile", data);

      // Update stored user data
      if (response.data.data) {
        const user = response.data.data;
        localStorage.setItem("user", JSON.stringify(user));
      }

      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Check if user is authenticated
   * @returns {boolean} - True if authenticated
   */
  isAuthenticated: () => {
    const token = localStorage.getItem("token");
    return !!token;
  },

  /**
   * Get stored user data
   * @returns {Object|null} - User data or null
   */
  getStoredUser: () => {
    try {
      const user = localStorage.getItem("user");
      return user ? JSON.parse(user) : null;
    } catch {
      return null;
    }
  },

  /**
   * Get stored token
   * @returns {string|null} - Token or null
   */
  getToken: () => {
    return localStorage.getItem("token");
  },
};

export default authService;
