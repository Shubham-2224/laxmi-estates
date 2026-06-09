const API_BASE = "/api";

let adminPassword = sessionStorage.getItem("laxmi-admin-pwd") || "";
let userToken = localStorage.getItem("laxmi-user-token") || "";

export function setUserToken(token) {
  userToken = token || "";
  if (token) localStorage.setItem("laxmi-user-token", token);
  else localStorage.removeItem("laxmi-user-token");
}

export function getUserToken() {
  return userToken;
}

async function userRequest(path, options = {}) {
  const headers = { ...(options.headers || {}), Authorization: `Bearer ${userToken}` };
  let body = options.body;
  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers, body });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    if (res.status === 404) {
      throw new Error(
        err.error || "Server not updated. Stop the server and run: npm run dev"
      );
    }
    throw new Error(err.error || err.message || `Request failed (${res.status})`);
  }
  return res.json();
}

async function userRequestRaw(path, options = {}) {
  const headers = { ...(options.headers || {}), Authorization: `Bearer ${userToken}` };
  let body = options.body;
  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers, body });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

export function setAdminPassword(password) {
  adminPassword = password;
  if (password) sessionStorage.setItem("laxmi-admin-pwd", password);
  else sessionStorage.removeItem("laxmi-admin-pwd");
}

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };

  if (adminPassword) headers["X-Admin-Password"] = adminPassword;

  let body = options.body;
  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers, body });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `Request failed (${res.status})`);
  }

  return res.json();
}

// Properties
export const getProperties = () => request("/properties");
export const getProperty = (id) => request(`/properties/${id}`);
export const createProperty = (data) => request("/properties", { method: "POST", body: data });
export const updateProperty = (id, data) =>
  request(`/properties/${id}`, { method: "PUT", body: data });
export const deleteProperty = (id) => request(`/properties/${id}`, { method: "DELETE" });

// Settings
export const getSettings = () => request("/settings");
export const updateSettings = (data) => request("/settings", { method: "PUT", body: data });
export const updateSettingsSection = (section, data) =>
  request(`/settings/${section}`, { method: "PUT", body: data });

// Services
export const getServices = () => request("/services");
export const updateServicesSection = (data) =>
  request("/services/section", { method: "PUT", body: data });
export const createService = (data) => request("/services", { method: "POST", body: data });
export const updateService = (id, data) =>
  request(`/services/${id}`, { method: "PUT", body: data });
export const deleteService = (id) => request(`/services/${id}`, { method: "DELETE" });

// Upload
export async function uploadImage(file) {
  const form = new FormData();
  form.append("image", file);
  const data = await request("/upload", { method: "POST", body: form });
  return data.url;
}

export async function uploadImages(files) {
  const form = new FormData();
  files.forEach((f) => form.append("images", f));
  const data = await request("/upload/multiple", { method: "POST", body: form });
  return data.urls;
}

export const resetDatabase = () => request("/reset", { method: "POST" });

// Inquiries (public submit)
export async function submitInquiry(data) {
  let res;
  try {
    res = await fetch(`${API_BASE}/inquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  } catch {
    throw new Error(
      "Cannot reach server. Please run: npm run dev:all"
    );
  }

  if (!res.ok) {
    const text = await res.text();
    if (res.status === 404) {
      throw new Error(
        "Server not updated. Stop the server and run: npm run dev:all"
      );
    }
    try {
      const err = JSON.parse(text);
      throw new Error(err.error || "Failed to send message");
    } catch {
      throw new Error(text || "Failed to send message");
    }
  }
  return res.json();
}

// Inquiries (admin)
export const getInquiries = () => request("/inquiries");
export const markInquiryRead = (id) =>
  request(`/inquiries/${id}/read`, { method: "PATCH" });
export const markInquiryUnread = (id) =>
  request(`/inquiries/${id}/unread`, { method: "PATCH" });
export const deleteInquiry = (id) =>
  request(`/inquiries/${id}`, { method: "DELETE" });

// User auth
async function authRequest(path, body) {
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Cannot reach server. Please run: npm run dev");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const registerUser = async (data) => {
  const r = await authRequest("/auth/register", data);
  setUserToken(r.token);
  return r;
};
export const loginUser = async (data) => {
  const r = await authRequest("/auth/login", data);
  setUserToken(r.token);
  return r;
};
export const getMe = () => userRequest("/auth/me");
export const logoutUser = () =>
  userRequest("/auth/logout", { method: "POST" }).finally(() => setUserToken(""));

// Subscription & payments
export const getPlans = () => request("/plans");
export const createPaymentOrder = (planId) =>
  userRequest("/payments/create-order", { method: "POST", body: { planId } });
export const verifyPayment = (data) =>
  userRequest("/payments/verify", { method: "POST", body: data });
export const unlockProperty = (id) =>
  userRequestRaw(`/properties/${id}/unlock`, { method: "POST" });

// Property listings (sell)
export const getListingFee = () => request("/listings/fee");
export const getMyListings = () => userRequest("/listings/my");
export const createListingOrder = (propertyData) =>
  userRequest("/listings/create-order", { method: "POST", body: propertyData });
export const verifyListingPayment = (data) =>
  userRequest("/listings/verify", { method: "POST", body: data });

export async function uploadListingImage(file) {
  const form = new FormData();
  form.append("image", file);
  return userRequest("/listings/upload", { method: "POST", body: form });
}

export async function uploadListingImages(files) {
  const form = new FormData();
  files.forEach((f) => form.append("images", f));
  return userRequest("/listings/upload/multiple", { method: "POST", body: form });
}

// Admin subscriptions
export const getSubscriptionLogs = () => request("/subscriptions/logs");
export const getListingPaymentLogs = () => request("/subscriptions/listing-logs");
export const getSubscriptionUsers = () => request("/subscriptions/users");
export const updatePlans = (plans) => request("/plans", { method: "PUT", body: plans });
