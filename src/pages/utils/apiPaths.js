import axios from "axios";

const API = axios.create({
  baseURL: "https://job-portal-backend-n35h.onrender.com/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT Token automatically
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle unauthorized response
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn("Unauthorized access");

      // Optional: Uncomment if you want automatic logout
      // localStorage.removeItem("token");
      // localStorage.removeItem("user");
      // localStorage.removeItem("role");
      // window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

export default API;
