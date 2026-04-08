"use client";

import { useState, useEffect, useCallback, ReactNode } from "react";
import { StoreContext, loadData, saveData } from "@/lib/store";
import { AppData } from "@/lib/types";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setDataRaw] = useState<AppData | null>(null);

  useEffect(() => {
    setDataRaw(loadData());
  }, []);

  const setData = useCallback((update: AppData | ((prev: AppData) => AppData)) => {
    setDataRaw((prev) => {
      if (!prev) return prev;
      const next = typeof update === "function" ? update(prev) : update;
      saveData(next);
      return next;
    });
  }, []);

  if (!data) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <StoreContext.Provider value={{ data, setData }}>
      {children}
    </StoreContext.Provider>
  );
}
