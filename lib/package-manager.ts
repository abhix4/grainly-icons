export const PACKAGE_MANAGERS = ["npm", "pnpm", "yarn", "bun"] as const;

export type PackageManager = (typeof PACKAGE_MANAGERS)[number];

const runners: Record<PackageManager, string> = {
  npm: "npx",
  pnpm: "pnpm dlx",
  yarn: "yarn dlx",
  bun: "bunx --bun",
};

// Previews can use a public snapshot before the main site deploys the new files.
// A shadcn consumer must be able to fetch this URL without a preview session.
const root = process.env.NEXT_PUBLIC_GRAINLY_REGISTRY_URL || "https://grainlyicons.abhii.space/r";
export const registryTemplate = `${root.replace(/\/+$/, "")}/{name}.json`;

export function getIconCommand(manager: PackageManager, title: string, named = false) {
  const source = named ? `@grainly/${title}` : registryTemplate.replace("{name}", title);
  return `${runners[manager]} shadcn@latest add "${source}"`;
}
