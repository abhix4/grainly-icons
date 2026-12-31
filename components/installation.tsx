"use client";

import { getIconCommand } from "@/lib/package-manager";
import { usePackageManager } from "./package-manager-provider";
import PackageManagerSelector from "./package-manager-selector";
import CodeBlock from "./code-block";

export default function Installation({ title, heading }: { title: string; heading?: string }) {
  const { packageManager } = usePackageManager();

  return (
    <>
      <div className="preview-row">
        {heading && <h3>{heading}</h3>}
        <PackageManagerSelector />
      </div>
      <CodeBlock label="installation command" code={getIconCommand(packageManager, title)} />
    </>
  );
}
