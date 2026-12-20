const API_BASE = import.meta.env.VITE_API_BASE || "/api";

// Endpoints where a 401 is expected (wrong OTP, not signed in yet) and must
// not trigger the global "session expired" logout.
const AUTH_ENDPOINTS = [
  "/user/login",
  "/user/verify",
  "/user/resend",
  "/user/me",
];

const apiCall = async (endpoint, method = "GET", data = null) => {
  const config = {
    method,
    credentials: "include",
  };

  if (method !== "GET" && method !== "HEAD" && data) {
    if (data instanceof FormData) {
      config.body = data; // multipart
    } else {
      config.headers = {
        "Content-Type": "application/json",
      };
      config.body = JSON.stringify(data);
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, config);
  } catch {
    throw new Error(
      "Cannot reach the server. Check your connection and try again."
    );
  }

  let payload = null;
  if ((response.headers.get("content-type") || "").includes("application/json")) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const isAuthEndpoint = AUTH_ENDPOINTS.some((path) =>
      endpoint.startsWith(path)
    );
    if (response.status === 401 && !isAuthEndpoint) {
      window.dispatchEvent(new CustomEvent("auth:unauthorized"));
    }

    const message =
      payload?.msg ||
      payload?.message ||
      (response.status === 401
        ? "Your session has expired. Please sign in again."
        : response.status === 403
        ? "You do not have permission to do that."
        : response.status === 429
        ? "Too many requests. Please wait a moment."
        : "Something went wrong. Please try again.");

    const error = new Error(message);
    error.status = response.status;
    error.data = payload;
    throw error;
  }

  return payload;
};

// Login API
export const authAPI = {
  verify: (data) => apiCall("/user/verify", "POST", data),
  create: (data) => apiCall("/user/login", "POST", data),
  logout: () => apiCall("/user/logout", "POST"),
  resendOtp: (data) => apiCall("/user/resend", "POST", data),
};

// Event API
export const eventAPI = {
  get: () => apiCall("/event"),
  getStatus: () => apiCall("/event/status"),
  getTime: () => apiCall("/getTime"),
  update: (data) => apiCall("/event", "PATCH", data),
};

// Title API
export const titleAPI = {
  getAll: () => apiCall("/titles"),
  create: (data) => apiCall("/titles", "POST", data),
  update: (id, data) => apiCall(`/titles/${id}`, "PATCH", data),
  delete: (id) => apiCall(`/titles/${id}`, "DELETE"),
};
export const genderAPI = {
  getAll: () => apiCall("/gender"),
};

// contestant API
export const contestantAPI = {
  getAll: () => apiCall("/contestants"),
  getAllImages: () => apiCall("/images"),
  create: (data) => apiCall("/contestants", "POST", data),
  update: (id, data) => apiCall(`/contestants/${id}`, "PATCH", data),
  delete: (id) => apiCall(`/contestants/${id}`, "DELETE"),
};

// User API
export const userAPI = {
  getAll: () => apiCall("/users"),
  me: () => apiCall("/user/me"),
  create: (data) => apiCall("/users", "POST", data),
  update: (data) => apiCall(`/users`, "PATCH", data),
  delete: (id) => apiCall(`/users/${id}`, "DELETE"),
};

// Guest API
export const guestAPI = {
  getAll: () => apiCall("/guests"),
  create: (data) => apiCall("/guests", "POST", data),
  login: (data) => apiCall("/guests/login", "POST", data),
  lookup: (phone) => apiCall(`/guests/lookup?phone=${encodeURIComponent(phone)}`),
  update: (data) => apiCall(`/guests`, "PATCH", data),
  delete: (id) => apiCall(`/guests/${id}`, "DELETE"),
};

// Result API
export const resultAPI = {
  getAll: () => apiCall("/results"),
  getByTitle: (titleId) => apiCall(`/results/${titleId}`),
  getRanking: (titleId) => apiCall(`/ranking/${titleId}`),
  getBar: (titleId) => apiCall(`/bar/${titleId}`),
  getLine: (titleId, conId) => apiCall(`/line/${titleId}/${conId}`),
};
export const voteAPI = {
  getAll: () => apiCall("/results"),
  getByTitle: (titleId) => apiCall(`/results/${titleId}`),
  submit: (data) => apiCall("/vote", "POST", data),
  myVote: () => apiCall("/vote"),
};
