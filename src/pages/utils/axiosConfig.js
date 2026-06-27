import axios from "axios";

const api = axios.create({
  baseURL: "https://job-portal-backend-n35h.onrender.com",
  withCredentials: false,
});

api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("userToken") ||
      localStorage.getItem("authToken");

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
    if (error?.response?.status === 401) {
      console.error("Unauthorized request. Token missing or invalid.");
    }
    return Promise.reject(error);
  }
);

export default api;
