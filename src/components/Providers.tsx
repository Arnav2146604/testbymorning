"use client";

import { SessionProvider } from "next-auth/react";
import { ReactNode } from "react";
import { ToastContainer } from "@/components/ui/Toast";
import ScrollProgress from "@/components/layout/ScrollProgress";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <ScrollProgress />
      {children}
      <ToastContainer />
    </SessionProvider>
  );
}
