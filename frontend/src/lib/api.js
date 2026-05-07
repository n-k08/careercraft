const trimTrailingSlash = (value) => String(value || "").replace(/\/+$/, "");
const getDefaultApiBaseUrl = () => {
  if (typeof window === "undefined") {
    return "http://localhost:4000/api/v1";
  }

  return `${window.location.protocol}//${window.location.hostname}:4000/api/v1`;
};

const API_BASE_URL = trimTrailingSlash(
  import.meta.env.VITE_API_BASE_URL || getDefaultApiBaseUrl()
);

const PUBLIC_APP_URL = trimTrailingSlash(
  import.meta.env.VITE_PUBLIC_APP_URL ||
    (typeof window !== "undefined" ? window.location.origin : "http://localhost:5173")
);

const request = async (path, { method = "GET", body, token } = {}) => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {})
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok || !payload?.success) {
    const error = new Error(payload?.error?.message || "Request failed");
    error.statusCode = response.status;
    error.details = payload?.error?.details || null;
    throw error;
  }

  return payload.data;
};

export const getApiBaseUrl = () => API_BASE_URL;
export const getPublicAppUrl = () => PUBLIC_APP_URL;

export const api = {
  get: (path, token) => request(path, { token }),
  post: (path, body, token) =>
    request(path, {
      method: "POST",
      body,
      token
    }),
  put: (path, body, token) =>
    request(path, {
      method: "PUT",
      body,
      token
    }),
  delete: (path, token) =>
    request(path, {
      method: "DELETE",
      token
    })
};
