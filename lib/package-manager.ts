export const PACKAGE_MANAGERS = ["npm", "pnpm", "yarn", "bun"] as const;

export type PackageManager = (typeof PACKAGE_MANAGERS)[number];

const PACKAGE_MANAGER_RUNNERS: Record<PackageManager, string> = {
  npm: "npx",
  pnpm: "pnpm dlx",
  yarn: "yarn dlx",
  bun: "bunx --bun",
};

export function getPackageManagerRunner(packageManager: PackageManager) {
  return PACKAGE_MANAGER_RUNNERS[packageManager];
}

export function getInstallCommand(packageManager: PackageManager, registryUrl: string) {
  return `${getPackageManagerRunner(packageManager)} shadcn@latest add "${registryUrl}"`;
}

export function getIconCommand(packageManager: PackageManager, title: string) {
  return getInstallCommand(packageManager, `https://grainlyicons.abhii.space/r/${title}.json`);
}
