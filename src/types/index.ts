export * from "./resume";
export * from "./ats";
export * from "./job";

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface UserSession {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  tier: "FREE" | "SMART" | "INTELLIGENCE";
  subscriptionStatus: string;
}
