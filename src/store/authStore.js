import { create } from "zustand";
import apiClient from "../services/apiClient";
import { initializeSocket, disconnectSocket } from "../services/socketService";

const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      // Ensure email and password are trimmed before sending
      const trimmedEmail = email?.trim() || email;
      const trimmedPassword = password?.trim() || password;

      const response = await apiClient.post("/auth/login", {
        email: trimmedEmail,
        password: trimmedPassword,
      });
      const { user, accessToken, refreshToken } = response.data.data;

      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("refreshToken", refreshToken);

      set({
        user,
        isAuthenticated: true,
        isLoading: false,
      });

      // Initialize Socket.IO connection after successful login
      initializeSocket();

      return response.data;
    } catch (error) {
      // Handle network errors (server not running)
      if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
        const errorMsg =
          "Cannot connect to server. Please make sure the backend server is running on http://localhost:8000";
        set({ error: errorMsg, isLoading: false });
        console.error("Network error - Server may not be running:", error);
        throw error;
      }

      const errorData = error.response?.data;
      const statusCode = error.response?.status;
      let userFriendlyMessage =
        "Login failed. Please check your email and password.";

      // Handle authentication errors (401 = unauthorized, wrong credentials)
      if (statusCode === 401) {
        userFriendlyMessage = "Incorrect email or password. Please try again.";
      }
      // Handle not found (404 = user doesn't exist)
      else if (statusCode === 404) {
        userFriendlyMessage = "No account found with this email address.";
      }
      // Handle validation errors (400 = bad request, validation failed)
      else if (statusCode === 400) {
        if (errorData?.errors && Array.isArray(errorData.errors)) {
          // Check if it's a validation error or authentication error
          const hasAuthError = errorData.errors.some(
            (err) =>
              err.field === "password" ||
              err.field === "email" ||
              err.message?.toLowerCase().includes("password") ||
              err.message?.toLowerCase().includes("incorrect") ||
              err.message?.toLowerCase().includes("invalid credentials")
          );

          if (hasAuthError) {
            userFriendlyMessage =
              "Incorrect email or password. Please try again.";
          } else {
            // Show validation errors for other fields
            const fieldErrors = errorData.errors.map((err) => {
              const field = err.field || "field";
              const message = err.message || "Invalid value";
              return `${field}: ${message}`;
            });
            userFriendlyMessage = errorData.message
              ? `${errorData.message} (${fieldErrors.join(", ")})`
              : fieldErrors.join(", ");
          }
        } else if (errorData?.message) {
          // Check if the message indicates authentication failure
          const message = errorData.message.toLowerCase();
          if (
            message.includes("password") ||
            message.includes("incorrect") ||
            message.includes("invalid credentials") ||
            message.includes("authentication")
          ) {
            userFriendlyMessage =
              "Incorrect email or password. Please try again.";
          } else {
            userFriendlyMessage = errorData.message;
          }
        }
      }
      // Handle other errors with custom messages
      else if (errorData?.message) {
        const message = errorData.message.toLowerCase();
        if (
          message.includes("password") ||
          message.includes("incorrect") ||
          message.includes("invalid credentials") ||
          message.includes("authentication")
        ) {
          userFriendlyMessage =
            "Incorrect email or password. Please try again.";
        } else {
          userFriendlyMessage = errorData.message;
        }
      }

      set({ error: userFriendlyMessage, isLoading: false });
      console.error("Login error:", error.response?.data || error);
      throw error;
    }
  },

  register: async (
    name,
    email,
    password,
    timezone = "Africa/Lagos",
    currency = "NGN"
  ) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.post("/auth/register", {
        name,
        email,
        password,
        timezone,
        currency,
      });

      set({
        isLoading: false,
      });

      return response.data;
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Registration failed";
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");

    // Disconnect Socket.IO on logout
    disconnectSocket();

    set({
      user: null,
      isAuthenticated: false,
    });
  },

  fetchCurrentUser: async () => {
    try {
      const response = await apiClient.get("/auth/me");
      set({
        user: response.data.data.user,
        isAuthenticated: true,
      });
      return response.data;
    } catch (error) {
      set({ isAuthenticated: false });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;
