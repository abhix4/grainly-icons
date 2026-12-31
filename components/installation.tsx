"use client";

import Link from "next/link";
import { getIconCommand } from "@/lib/package-manager";
import { usePackageManager } from "./package-manager-provider";
import PackageManagerSelector from "./package-manager-selector";
import CodeBlock from "./code-block";

export function RegistryOption({ showLink = false }: { showLink?: boolean }) {
  const { namedRegistry, setNamedRegistry } = usePackageManager();
  return (
    <div className="registry-option">
      <label>
        <input
          type="checkbox"
          checked={namedRegistry}
          onChange={(event) => setNamedRegistry(event.target.checked)}
        />
        Use @grainly after setup
      </label>
      {showLink && <Link href="/docs#registry">Registry setup</Link>}
    </div>
  );
}

export default function Installation({
  title,
  mode = "direct",
}: {
  title: string;
  mode?: "direct" | "named";
}) {
  const { packageManager } = usePackageManager();
  const named = mode === "named";

  return (
    <>
      <PackageManagerSelector />
      <CodeBlock
        label={named ? "named installation command" : "installation command"}
        code={getIconCommand(packageManager, title, named)}
      />
      {named && <RegistryOption />}
    </>
  );
}
