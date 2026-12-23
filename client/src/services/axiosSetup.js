import axios from "axios";
import toast from "react-hot-toast";
import store from "../features/store";
import { logoutUser } from "../features/auth/authSlice";

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const message =
      error?.response?.data?.message || error?.message || "";
    const url = error?.config?.url || "";
    const isLoginRequest = url.includes("/api/auth/login");
    const isBlocked = status === 403 && message.includes("Blocked");

    if (!isLoginRequest && (status === 401 || isBlocked)) {
      localStorage.removeItem("user");
      store.dispatch(logoutUser());
      toast.error(
        status === 401
          ? "Session expired. Please login again."
          : message,
      );

      if (window.location.pathname !== "/login") {
        window.location.assign("/login");
      }
    }

    return Promise.reject(error);
  },
);
