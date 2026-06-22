const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function request<T>(
  endpoint: string,
  method: "GET" | "POST" | "PUT" | "DELETE" = "GET",
  body?: any,
  token?: string
): Promise<T> {
  const headers: HeadersInit = {
    "Content-Type": "application/json"
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const config: RequestInit = {
    method,
    headers
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, config);
    const json = await response.json();

    if (!response.ok) {
      throw new Error(json.message || "Something went wrong");
    }

    return json.data as T;
  } catch (error: any) {
    console.error(`API Request Error [${method} ${endpoint}]:`, error);
    throw error;
  }
}

export const apiService = {
  // Authentication
  signup: (email: string, password: string, name: string) => {
    return request<{ token: string; user: any }>("/auth/signup", "POST", { email, password, name });
  },

  login: (email: string, password: string) => {
    return request<{ token: string; user: any }>("/auth/login", "POST", { email, password });
  },

  loginWithGoogle: (idToken: string) => {
    return request<{ token: string; user: any }>("/auth/google", "POST", { idToken });
  },
  
  getMe: (token: string) => {
    return request<{ user: any }>("/auth/me", "GET", undefined, token);
  },

  getAuthConfig: () => {
    return request<{ googleClientId: string }>("/auth/config", "GET");
  },

  // Trips CRUD
  createTrip: (token: string, tripData: { destination: string; days: number; budgetType: "Low" | "Medium" | "High"; interests: string[]; travelStyle?: string }) => {
    return request<{ trip: any; plan: any; isFromCache: boolean }>("/trips", "POST", tripData, token);
  },

  listTrips: (token: string, limit = 10, skip = 0) => {
    return request<{ trips: any[]; total: number; limit: number; skip: number }>(`/trips?limit=${limit}&skip=${skip}`, "GET", undefined, token);
  },

  getTrip: (token: string, tripId: string) => {
    return request<{ trip: any; plan: any; chatHistory: any[] }>(`/trips/${tripId}`, "GET", undefined, token);
  },

  modifyTrip: (token: string, tripId: string, message: string) => {
    return request<{ trip: any; plan: any; chatHistory: any[] }>(`/trips/${tripId}`, "PUT", { message }, token);
  },

  addActivity: (token: string, tripId: string, dayNumber: number, activity: { time: string; activity: string; description: string; cost: number; duration: string; location?: string }) => {
    return request<{ trip: any; plan: any; chatHistory: any[] }>(`/trips/${tripId}/activity`, "POST", { dayNumber, activity }, token);
  },

  deleteActivity: (token: string, tripId: string, dayNumber: number, activityIndex: number) => {
    return request<{ trip: any; plan: any; chatHistory: any[] }>(`/trips/${tripId}/activity/delete`, "POST", { dayNumber, activityIndex }, token);
  },

  regenerateDay: (token: string, tripId: string, dayNumber: number, instruction?: string) => {
    return request<{ trip: any; plan: any; chatHistory: any[] }>(`/trips/${tripId}/regenerate-day`, "POST", { dayNumber, instruction }, token);
  },

  deleteTrip: (token: string, tripId: string) => {
    return request<any>(`/trips/${tripId}`, "DELETE", undefined, token);
  },

  // DSA Helpers
  getAutocomplete: async (query: string): Promise<string[]> => {
    if (!query || query.length < 1) return [];
    try {
      const response = await fetch(`${BASE_URL}/dsa/autocomplete?q=${encodeURIComponent(query)}`);
      const json = await response.json();
      return json?.data?.suggestions || [];
    } catch (e) {
      console.error("Autocomplete fetch failed:", e);
      return [];
    }
  },

  getRecommendations: async (interests: string[]): Promise<any[]> => {
    try {
      const response = await fetch(`${BASE_URL}/dsa/recommendations?interests=${encodeURIComponent(interests.join(","))}`);
      const json = await response.json();
      return json?.data?.recommendations || [];
    } catch (e) {
      console.error("Recommendations fetch failed:", e);
      return [];
    }
  }
};

export default apiService;
