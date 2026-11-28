import axios from "axios";

let redirectingToLogin = false;

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || (
    import.meta.env.DEV
      ? "http://localhost:5001/api/v1"
      : "https://booksphere-backend-zd4g.onrender.com/api/v1"
  )
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message;
    const requestUrl = error.config?.url || "";
    const authEndpoint = /\/auth\/(login|register)(?:\?|$)/.test(requestUrl);
    const invalidAuthentication =
      message === "Token required" || message === "Invalid or expired token";

    if (
      status === 401 &&
      invalidAuthentication &&
      !authEndpoint &&
      !redirectingToLogin
    ) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      if (window.location.pathname !== "/login") {
        redirectingToLogin = true;
        window.location.replace("/login");
      }
    }

    return Promise.reject(error);
  }
);

export default api;
