import { useState, useEffect, useCallback, useRef } from "react";
import { useSession } from "next-auth/react";
import { useNotificationStore } from "@/lib/stores";

// ============== useDebounce ==============

export function useDebounce<T>(value: T, delay: number = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

// ============== useTier ==============

export function useTier() {
  const { data: session } = useSession();
  const tier = (session?.user as any)?.tier || "FREE";

  return {
    tier,
    isFree: tier === "FREE",
    isSmart: tier === "SMART",
    isIntelligence: tier === "INTELLIGENCE",
    isPaid: tier === "SMART" || tier === "INTELLIGENCE",
    canScan: true,
    canTailor: tier === "SMART" || tier === "INTELLIGENCE",
    canMatchJobs: tier === "INTELLIGENCE",
    canTrackApps: tier === "INTELLIGENCE",
    canViewAnalytics: tier === "INTELLIGENCE",
    canGenerateCoverLetter: tier === "SMART" || tier === "INTELLIGENCE",
  };
}

// ============== useToast ==============

export function useToast() {
  const { addToast, removeToast, clearAll, toasts } = useNotificationStore();

  const success = useCallback(
    (message: string) => addToast({ type: "success", message, duration: 4000 }),
    [addToast]
  );
  const error = useCallback(
    (message: string) => addToast({ type: "error", message, duration: 6000 }),
    [addToast]
  );
  const info = useCallback(
    (message: string) => addToast({ type: "info", message, duration: 4000 }),
    [addToast]
  );
  const warning = useCallback(
    (message: string) => addToast({ type: "warning", message, duration: 5000 }),
    [addToast]
  );

  return { toasts, success, error, info, warning, removeToast, clearAll };
}

// ============== useLocalStorage ==============

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === "undefined") return initialValue;
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: T | ((val: T) => T)) => {
      try {
        const valueToStore =
          value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);
        if (typeof window !== "undefined") {
          window.localStorage.setItem(key, JSON.stringify(valueToStore));
        }
      } catch (err) {
        console.error("useLocalStorage error:", err);
      }
    },
    [key, storedValue]
  );

  return [storedValue, setValue] as const;
}

// ============== useFetch ==============

interface FetchState<T> {
  data: T | null;
  error: string | null;
  loading: boolean;
}

export function useFetch<T = any>(url: string, options?: RequestInit) {
  const [state, setState] = useState<FetchState<T>>({
    data: null,
    error: null,
    loading: true,
  });

  const refetch = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const res = await fetch(url, options);
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Request failed (${res.status})`);
      }
      const data = await res.json();
      setState({ data, error: null, loading: false });
      return data;
    } catch (err: any) {
      setState({ data: null, error: err.message, loading: false });
      return null;
    }
  }, [url]);

  useEffect(() => {
    refetch();
  }, [url]);

  return { ...state, refetch };
}

// ============== useIntersectionObserver ==============

export function useIntersectionObserver(
  options?: IntersectionObserverInit
) {
  const ref = useRef<HTMLElement | null>(null);
  const [isIntersecting, setIntersecting] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIntersecting(entry.isIntersecting),
      { threshold: 0.1, ...options }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { ref, isIntersecting };
}

// ============== useMediaQuery ==============

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia(query);
    setMatches(media.matches);

    const listener = (e: MediaQueryListEvent) => setMatches(e.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [query]);

  return matches;
}

// ============== useCopyToClipboard ==============

export function useCopyToClipboard() {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout>();

  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setCopied(false), 2000);
      return true;
    } catch {
      return false;
    }
  }, []);

  return { copied, copy };
}

// ============== useFileUpload ==============

interface UploadOptions {
  maxSizeMB?: number;
  allowedTypes?: string[];
  onError?: (msg: string) => void;
}

export function useFileUpload(opts: UploadOptions = {}) {
  const { maxSizeMB = 5, allowedTypes = [".pdf", ".docx"], onError } = opts;
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFile = useCallback(
    (f: File | null) => {
      if (!f) {
        setFile(null);
        setPreview(null);
        return;
      }

      // Validate size
      if (f.size > maxSizeMB * 1024 * 1024) {
        onError?.(`File must be under ${maxSizeMB}MB`);
        return;
      }

      // Validate type
      const ext = "." + f.name.split(".").pop()?.toLowerCase();
      if (!allowedTypes.includes(ext) && !allowedTypes.includes(f.type)) {
        onError?.(`Allowed file types: ${allowedTypes.join(", ")}`);
        return;
      }

      setFile(f);
      setPreview(f.name);
    },
    [maxSizeMB, allowedTypes, onError]
  );

  const clear = useCallback(() => {
    setFile(null);
    setPreview(null);
  }, []);

  return { file, preview, handleFile, clear };
}
