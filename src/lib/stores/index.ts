import { create } from "zustand";

// ============== USER STORE ==============

interface UserState {
  tier: string;
  name: string | null;
  email: string | null;
  subscriptionStatus: string | null;
  setUser: (user: Partial<UserState>) => void;
  clear: () => void;
}

export const useUserStore = create<UserState>((set) => ({
  tier: "FREE",
  name: null,
  email: null,
  subscriptionStatus: null,
  setUser: (user) => set((state) => ({ ...state, ...user })),
  clear: () =>
    set({ tier: "FREE", name: null, email: null, subscriptionStatus: null }),
}));

// ============== SCAN STORE ==============

interface ScanState {
  file: File | null;
  jobDescription: string;
  isScanning: boolean;
  result: any | null;
  error: string | null;
  setFile: (file: File | null) => void;
  setJobDescription: (jd: string) => void;
  setScanning: (v: boolean) => void;
  setResult: (result: any) => void;
  setError: (err: string | null) => void;
  reset: () => void;
}

export const useScanStore = create<ScanState>((set) => ({
  file: null,
  jobDescription: "",
  isScanning: false,
  result: null,
  error: null,
  setFile: (file) => set({ file, result: null, error: null }),
  setJobDescription: (jobDescription) => set({ jobDescription }),
  setScanning: (isScanning) => set({ isScanning }),
  setResult: (result) => set({ result, isScanning: false }),
  setError: (error) => set({ error, isScanning: false }),
  reset: () =>
    set({
      file: null,
      jobDescription: "",
      isScanning: false,
      result: null,
      error: null,
    }),
}));

// ============== APPLICATION TRACKER STORE ==============

interface Application {
  id: string;
  company: string;
  role: string;
  status: string;
  url?: string;
  appliedDate?: string;
  notes?: string;
  resumeVersion?: string;
}

interface ApplicationState {
  applications: Application[];
  isLoading: boolean;
  setApplications: (apps: Application[]) => void;
  updateStatus: (id: string, status: string) => void;
  addApplication: (app: Application) => void;
  removeApplication: (id: string) => void;
  setLoading: (v: boolean) => void;
}

export const useApplicationStore = create<ApplicationState>((set) => ({
  applications: [],
  isLoading: false,
  setApplications: (applications) => set({ applications, isLoading: false }),
  updateStatus: (id, status) =>
    set((state) => ({
      applications: state.applications.map((app) =>
        app.id === id ? { ...app, status } : app
      ),
    })),
  addApplication: (app) =>
    set((state) => ({
      applications: [app, ...state.applications],
    })),
  removeApplication: (id) =>
    set((state) => ({
      applications: state.applications.filter((a) => a.id !== id),
    })),
  setLoading: (isLoading) => set({ isLoading }),
}));

// ============== NOTIFICATION STORE ==============

export interface Toast {
  id: string;
  type: "success" | "error" | "info" | "warning";
  message: string;
  duration?: number;
}

interface NotificationState {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, "id">) => void;
  removeToast: (id: string) => void;
  clearAll: () => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  toasts: [],
  addToast: (toast) =>
    set((state) => ({
      toasts: [
        ...state.toasts,
        { ...toast, id: `toast-${Date.now()}-${Math.random().toString(36).slice(2)}` },
      ],
    })),
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
  clearAll: () => set({ toasts: [] }),
}));
