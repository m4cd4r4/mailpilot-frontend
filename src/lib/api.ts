import { getToken, removeToken } from "./auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function fetchAPI<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const token = getToken();

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  });

  if (res.status === 401) {
    removeToken();
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
    throw new Error("Unauthorized");
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(error.detail || "Request failed");
  }

  return res.json();
}

// Types
export interface List {
  id: string;
  name: string;
  description?: string;
  subscriber_count: number;
  created_at: string;
}

export interface Subscriber {
  id: string;
  email: string;
  name?: string;
  status: "active" | "unsubscribed" | "bounced" | "complained";
  created_at: string;
}

export interface Campaign {
  id: string;
  name: string;
  subject: string;
  from_name: string;
  from_email: string;
  reply_to?: string;
  html_content?: string;
  text_content?: string;
  status: "draft" | "scheduled" | "sending" | "sent" | "cancelled";
  scheduled_at?: string;
  sent_at?: string;
  created_at: string;
  total_recipients?: number;
  sent?: number;
  delivered?: number;
  opened?: number;
  clicked?: number;
  bounced?: number;
  unsubscribed?: number;
}

// API functions
export const api = {
  // Lists
  getLists: () => fetchAPI<List[]>("/api/lists"),
  createList: (data: { name: string; description?: string }) =>
    fetchAPI<List>("/api/lists", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  deleteList: (id: string) =>
    fetchAPI<void>(`/api/lists/${id}`, { method: "DELETE" }),

  // Subscribers
  getSubscribers: () => fetchAPI<Subscriber[]>("/api/subscribers"),
  createSubscriber: (data: {
    email: string;
    name?: string;
    list_ids?: string[];
  }) =>
    fetchAPI<Subscriber>("/api/subscribers", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  deleteSubscriber: (id: string) =>
    fetchAPI<void>(`/api/subscribers/${id}`, { method: "DELETE" }),

  // Campaigns
  getCampaigns: () => fetchAPI<Campaign[]>("/api/campaigns"),
  getCampaign: (id: string) => fetchAPI<Campaign>(`/api/campaigns/${id}`),
  createCampaign: (data: {
    name: string;
    subject: string;
    from_name: string;
    from_email: string;
    html_content?: string;
    list_ids?: string[];
  }) =>
    fetchAPI<Campaign>("/api/campaigns", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateCampaign: (id: string, data: Partial<Campaign>) =>
    fetchAPI<Campaign>(`/api/campaigns/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  sendCampaign: (id: string) =>
    fetchAPI<{ status: string; total_recipients: number }>(
      `/api/campaigns/${id}/send`,
      { method: "POST" }
    ),
  deleteCampaign: (id: string) =>
    fetchAPI<void>(`/api/campaigns/${id}`, { method: "DELETE" }),
};
