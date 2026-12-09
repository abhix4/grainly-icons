"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { PackageManager } from "@/lib/package-manager";

type PackageManagerContextValue = {
  packageManager: PackageManager;
  setPackageManager: (packageManager: PackageManager) => void;
};

const PackageManagerContext = createContext<PackageManagerContextValue | null>(null);

export function PackageManagerProvider({ children }: { children: ReactNode }) {
  const [packageManager, setPackageManager] = useState<PackageManager>("pnpm");

  return (
    <PackageManagerContext.Provider value={{ packageManager, setPackageManager }}>
      {children}
    </PackageManagerContext.Provider>
  );
}

export function usePackageManager() {
  const context = useContext(PackageManagerContext);
  if (!context) {
    throw new Error("usePackageManager must be used within PackageManagerProvider");
  }
  return context;
}
