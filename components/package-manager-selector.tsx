"use client";

import { PACKAGE_MANAGERS } from "@/lib/package-manager";
import { usePackageManager } from "@/components/package-manager-provider";

type PackageManagerSelectorProps = {
  className?: string;
};

export default function PackageManagerSelector({ className }: PackageManagerSelectorProps) {
  const { packageManager, setPackageManager } = usePackageManager();

  return (
    <div
      className={`grainly-package-manager${className ? ` ${className}` : ""}`}
      role="group"
      aria-label="Choose package manager"
    >
      {PACKAGE_MANAGERS.map((manager) => (
        <button
          key={manager}
          type="button"
          aria-pressed={packageManager === manager}
          onClick={() => setPackageManager(manager)}
        >
          {manager}
        </button>
      ))}
    </div>
  );
}
