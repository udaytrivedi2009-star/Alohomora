
import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_API_BASE_URL ||
    "/api",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("customer-token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      if (error.code === "ECONNABORTED") {
        error.message = "The server took too long to respond. Please try again.";
      } else if (!navigator.onLine) {
        error.message = "Your internet connection appears to be offline.";
      } else {
        error.message =
          "Cannot connect to the server. Please check whether the backend is running.";
      }
    } else {
      error.message =
        error.response.data?.message ||
        error.response.data?.error ||
        "Something went wrong. Please try again.";
    }

    return Promise.reject(error);
  }
);

export default api;
