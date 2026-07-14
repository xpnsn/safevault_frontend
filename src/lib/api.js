import axios from "axios";

export const tokenStore = {
  get: () => sessionStorage.getItem("sv_token"),
  set: (t) => sessionStorage.setItem("sv_token", t),
  clear: () => sessionStorage.removeItem("sv_token"),
};

const api = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (
      err.response?.status === 401 &&
      !err.config?.url?.includes("/security/login") &&
      !err.config?.url?.includes("/security/validate") &&
      !window.location.pathname.startsWith("/auth")
    ) {
      tokenStore.clear();
      window.location.href = "/auth/login";
    }
    return Promise.reject(err);
  }
);

export const AuthApi = {
  login: (d) => api.post("/api/v1/security/login", d),
  logout: () => api.post("/api/v1/security/logout"),
  validate: () => api.post("/api/v1/security/validate"),
  register: (d) => api.post("/api/v1/security/register", d),
  generateOtp: (channel) => api.get(`/api/v1/security/generate-otp/${channel}`),
  validateOtp: (channel, otp) => api.post(`/api/v1/security/validate-otp/${channel}/${otp}`),
  addAdmin: (username) => api.post(`/api/v1/security/admin/${username}`),
  removeAdmin: (username) => api.delete(`/api/v1/security/admin/${username}`),
};

export const AccountsApi = {
  create: (d) => api.post("/api/v1/accounts", d),
  details: (d) => api.post("/api/v1/accounts/details", d),
  remove: (d) => api.delete("/api/v1/accounts", { data: d }),
  unverified: () => api.get("/api/v1/accounts/admin/unverified-accounts"),
  adminGet: (id) => api.get(`/api/v1/accounts/admin/id/${id}`),
  verify: (id) => api.post(`/api/v1/accounts/admin/verify-account/${id}`),
};

export const TransactionsApi = {
  initiate: (d) => api.post("/api/v1/transactions/initiate", d),
  list: (params) => api.get("/api/v1/transactions", { params }),
  filter: (d) => api.request({ url: "/api/v1/transactions/filter", method: "get", data: d }),
};

export const apiError = (err, fallback = "Something went wrong") =>
  err?.response?.data?.message || err?.response?.data?.value || err?.message || fallback;

export default api;
