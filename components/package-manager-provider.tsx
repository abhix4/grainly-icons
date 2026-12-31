"use client";

import { createContext, useContext, type ReactNode } from "react";
import { usePreference } from "@/hooks/use-preference";
import { PACKAGE_MANAGERS, type PackageManager } from "@/lib/package-manager";

type PackageManagerContextValue = {
  packageManager: PackageManager;
  namedRegistry: boolean;
  setNamedRegistry: (named: boolean) => void;
  setPackageManager: (packageManager: PackageManager) => void;
};

const PackageManagerContext = createContext<PackageManagerContextValue | null>(null);

export function PackageManagerProvider({ children }: { children: ReactNode }) {
  const [saved, setPackageManager] = usePreference("grainly:manager", "pnpm");
  const [registry, setRegistry] = usePreference("grainly:registry", "direct");
  const packageManager = PACKAGE_MANAGERS.find((manager) => manager === saved) ?? "pnpm";

  return (
    <PackageManagerContext.Provider
      value={{
        packageManager,
        setPackageManager,
        namedRegistry: registry === "named",
        setNamedRegistry: (named) => setRegistry(named ? "named" : "direct"),
      }}
    >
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
