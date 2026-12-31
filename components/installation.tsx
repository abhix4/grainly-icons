"use client";

import Link from "next/link";
import { getIconCommand } from "@/lib/package-manager";
import { usePackageManager } from "./package-manager-provider";
import PackageManagerSelector from "./package-manager-selector";
import CodeBlock from "./code-block";

export default function Installation({
  title,
  mode = "direct",
}: {
  title: string;
  mode?: "direct" | "named" | "preview";
}) {
  const { packageManager, namedRegistry, setNamedRegistry } = usePackageManager();

  const preview = mode === "preview";
  const named = mode === "named";

  return (
    <>
      <div className="preview-row">
        {preview && <h3>Installation</h3>}
        <PackageManagerSelector />
      </div>
      <CodeBlock
        label={named ? "named installation command" : "installation command"}
        code={getIconCommand(packageManager, title, preview ? namedRegistry : named)}
      />
      {(preview || named) && (
        <div className="registry-option">
          <label>
            <input
              type="checkbox"
              checked={namedRegistry}
              onChange={(event) => setNamedRegistry(event.target.checked)}
            />
            Use @grainly in the library
          </label>
          {preview && (
            <Link href="/docs#registry" target="_blank" rel="noopener">
              Registry setup
            </Link>
          )}
        </div>
      )}
    </>
  );
}
