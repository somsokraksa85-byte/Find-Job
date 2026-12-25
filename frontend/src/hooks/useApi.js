import { useState, useCallback } from "react";
import toast from "react-hot-toast";

/**
 * Custom hook for making API calls with loading and error states
 * @param {Function} apiFunction - API function to call
 * @param {Object} options - Options
 * @param {boolean} options.showSuccessToast - Show success toast
 * @param {boolean} options.showErrorToast - Show error toast
 * @param {string} options.successMessage - Custom success message
 * @returns {Object} - { execute, loading, error, data }
 */
export const useApi = (apiFunction, options = {}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const {
    showSuccessToast = true,
    showErrorToast = true,
    successMessage = "Operation completed successfully",
  } = options;

  const execute = useCallback(
    async (...args) => {
      setLoading(true);
      setError(null);

      try {
        const response = await apiFunction(...args);
        setData(response.data);

        if (showSuccessToast) {
          toast.success(successMessage);
        }

        return { success: true, data: response.data };
      } catch (error) {
        const message =
          error.response?.data?.message || error.message || "Operation failed";
        setError(message);

        if (showErrorToast) {
          toast.error(message);
        }

        return { success: false, error: message };
      } finally {
        setLoading(false);
      }
    },
    [apiFunction, showSuccessToast, showErrorToast, successMessage],
  );

  return { execute, loading, error, data };
};

export default useApi;
