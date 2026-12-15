// All API calls go through the Next.js Route Handler proxy at /api/backend/*.
// This means the browser always calls the same origin — no CORS issues.
// The proxy (src/app/api/backend/[...path]/route.ts) forwards requests to
// the real backend server-to-server with the Vercel bypass secret if needed.
const BASE_URL = "/api/backend";

interface RequestOptions {
  method?: string;
  body?: unknown;
  token?: string;
  headers?: Record<string, string>;
}

async function request(path: string, options: RequestOptions = {}) {
  const method = options.method || "GET";

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (options.token) {
    headers["Authorization"] = `Bearer ${options.token}`;
  }

  const fetchOptions: RequestInit = {
    method,
    headers,
  };

  if (options.body && method !== "GET") {
    fetchOptions.body = JSON.stringify(options.body);
  }

  const response = await fetch(`${BASE_URL}${path}`, fetchOptions);

  if (!response.ok) {
    const errorData = await response
      .json()
      .catch(() => ({ message: "Request failed" }));
    throw new Error(errorData.message || "Request failed");
  }

  return response.json();
}

export const FitForgeApi = {
  contact: {
    submit: (body: {name:string; email:string; reason:string; subject:string; message:string}) =>
      request("/contact", { method:"POST", body }),
    inbox: (token:string) => request("/contact", { token }),
    resolve: (id:string, resolved:boolean, token:string) =>
      request(`/contact/${id}`, { method:"PATCH", token, body:{resolved} }),
  },
  // Auth
  auth: {
    forgot: (email: string) => request("/auth/forgot", { method: "POST", body: { email } }),
    reset: (token: string, password: string) =>
      request("/auth/reset", { method: "POST", body: { token, password } }),
    register: (body: { name: string; email: string; password: string }) =>
      request("/auth/register", { method: "POST", body }),
    login: (body: {email:string; password:string}) => request("/auth/login", { method: "POST", body }),
    refreshToken: (token: string) =>
      request("/auth/refresh-token", { method: "POST", body: { token } }),
  },

  // Users
  users: {
    getAll: (token: string) => request("/users", { token }),
    getById: (id: string, token: string) => request(`/users/${id}`, { token }),
    update: (id: string, body: Record<string, unknown>, token: string) =>
      request(`/users/${id}`, { method: "PATCH", body, token }),
    delete: (id: string, token: string) =>
      request(`/users/${id}`, { method: "DELETE", token }),
    updateRole: (body: { userId: string; role: string }, token: string) =>
      request("/users/role", { method: "PATCH", body, token }),
    getMyAiLogs: (token: string) => request("/users/ai-logs/me", { token }),
  },

  // Items / Blueprints
  items: {
    getAll: (
      params: {
        search?: string;
        category?: string;
        page?: number;
        limit?: number;
        rating?: number;
        sort?: string;
      } = {},
    ) => {
      const query = new URLSearchParams();
      if (params.search) query.append("search", params.search);
      if (params.category) query.append("category", params.category);
      if (params.page) query.append("page", params.page.toString());
      if (params.limit) query.append("limit", params.limit.toString());
      if (params.rating) query.append("rating", String(params.rating));
      if (params.sort) query.append("sort", params.sort);
      const qs = query.toString();
      return request(`/items${qs ? `?${qs}` : ""}`);
    },
    getById: (id: string) => request(`/items/${id}`),
    create: (body: Record<string, unknown>, token: string) =>
      request("/items", { method: "POST", body, token }),
    update: (id: string, body: Record<string, unknown>, token: string) =>
      request(`/items/${id}`, { method: "PATCH", body, token }),
    delete: (id: string, token: string) =>
      request(`/items/${id}`, { method: "DELETE", token }),
  },

  // Reviews
  reviews: {
    getByItem: (itemId: string) => request(`/reviews/item/${itemId}`),
    create: (
      body: { itemId: string; rating: number; comment: string },
      token: string,
    ) => request("/reviews", { method: "POST", body, token }),
    delete: (id: string, token: string) =>
      request(`/reviews/${id}`, { method: "DELETE", token }),
  },

  // Bookings
  bookings: {
    mine: (token: string) => request("/bookings/mine", { token }),
    saveContent: (id: string, content: string, revision: number, token: string) =>
      request(`/bookings/${id}/content`, { method: "PATCH", token, body: { content, revision } }),
    getAll: (token: string, status?: string) => {
      const path = status ? `/bookings?status=${status}` : "/bookings";
      return request(path, { token });
    },
    create: (body: { itemId: string }, token: string) =>
      request("/bookings", { method: "POST", body, token }),
    updateStatus: (id: string, body: { status: string }, token: string) =>
      request(`/bookings/${id}`, { method: "PATCH", body, token }),
    delete: (id: string, token: string) =>
      request(`/bookings/${id}`, { method: "DELETE", token }),
  },

  // Dashboard
  dashboard: {
    catalog: (token: string) => request("/dashboard/catalog", { token }),
    moderation: (token: string) => request("/dashboard/moderation", { token }),
    settings: (token: string) => request("/dashboard/settings", { token }),
    saveSettings: (token: string, body: { registrations: boolean; reviews: boolean; ai: boolean; model: string }) =>
      request("/dashboard/settings", { method: "PATCH", token, body }),
    overview: (token: string) => request("/dashboard/me", { token }),
    activity: (token: string, body: { weeklyGoal: number } | { day: string; logged: boolean }) =>
      request("/dashboard/me", { method: "PATCH", token, body }),
    getStats: (token: string) => request("/dashboard/stats", { token }),
    getChartData: (token: string) =>
      request("/dashboard/chart-data", { token }),
  },

  // AI
  ai: {
    chat: (prompt: string, token: string, context = "") =>
      request("/ai/chat", { method: "POST", body: { prompt, context }, token }),
    generateDescription: (title: string, token: string) =>
      request("/ai/generate-description", {
        method: "POST",
        body: { title },
        token,
      }),
    modify: (
      body: { content: string; modificationProfile: string },
      token: string,
    ) => request("/ai/modify", { method: "POST", body, token }),
    reviewSummary: (itemId: string, token: string) =>
      request("/ai/review-summary", {
        method: "POST",
        body: { itemId },
        token,
      }),
  },
};
