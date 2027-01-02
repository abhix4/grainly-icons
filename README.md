<p align="center">
  <img src="./public/grainly.svg" alt="Grainly icon" width="72" />
</p>

<h1 align="center">Grainly Icons</h1>

Grainly is a growing collection of pixel-inspired React icons based on [Lucide](https://lucide.dev/). Browse the collection, preview the pixel animation, and add individual icons to a project with the shadcn CLI.

- **Website:** [grainlyicons.abhii.space](https://grainlyicons.abhii.space)
- **Documentation:** [grainlyicons.abhii.space/docs](https://grainlyicons.abhii.space/docs)
- **Icon source:** [Lucide](https://lucide.dev/icons/)

The collection currently contains 224 icons. The website and registry are generated from the icon components in this repository.

## Features

- Press `/` to search by name or keyword, filter by category, and switch between grid and list views.
- Press Enter for the first search result. Use the arrow keys to browse the grid or step between previews.
- Select an icon to change its size and color just below its row. Copy the install command or JSX, or choose **Show code** to inspect both. Press Escape to return to the gallery.
- Bookmark icons on this device. The library also remembers the layout and preferred install command.
- Hover over an icon to animate its dots. The renderer respects reduced motion preferences.
- Copy a shadcn CLI install command for an individual icon.
- Install icons as local React components from the public registry.

![Grainly icon library](./public/og-image.png)

## Use an icon

With [shadcn configured](https://ui.shadcn.com/docs/installation), run this command from your React project’s root.

```bash
pnpm dlx shadcn@latest add "https://grainlyicons.abhii.space/r/activity.json"
```

Choose the command for your package manager. Replace `activity` with an icon name from the [icon collection](https://grainlyicons.abhii.space/).

| Package manager | Command |
| --- | --- |
| npm | `npx shadcn@latest add "https://grainlyicons.abhii.space/r/activity.json"` |
| pnpm | `pnpm dlx shadcn@latest add "https://grainlyicons.abhii.space/r/activity.json"` |
| yarn | `yarn dlx shadcn@latest add "https://grainlyicons.abhii.space/r/activity.json"` |
| bun | `bunx --bun shadcn@latest add "https://grainlyicons.abhii.space/r/activity.json"` |

### Short commands

For repeat installs, merge the `@grainly` entry into the existing `registries` object in `components.json`. Preserve the rest of the file and keep the literal `{name}` placeholder.

```json
{
  "registries": {
    "@grainly": "https://grainlyicons.abhii.space/r/{name}.json"
  }
}
```

```bash
npx shadcn@latest add "@grainly/activity"
```

Once the registry is configured, enable **Use @grainly after setup** in the icon preview or on the docs page. All copy buttons in the library will use short commands.

### React usage

The CLI installs the icon in `icons/` and its shared renderer in `utils/pixel-icon.tsx`. For a project with a `src/` directory, look under `src/`. Adjust the example to your import alias.

```tsx
import Activity from "@/icons/activity";

export default function Example() {
  return <Activity size={48} color="#ff5015" aria-label="Activity" />;
}
```

Icons default to 50 pixels, inherit text color and accept SVG props such as `className` and `style`. Use `size={16}` for a 16 px icon on the first render. After hydration, the pixel grid follows the displayed size, including CSS classes, relative units such as `1em`, and responsive changes.

Decorative icons are hidden from screen readers. Pass an accessible label for standalone images, or label the button for an icon-only control.

## Run Grainly locally

### Requirements

- Node.js 20.9 or newer
- npm

### Setup

```bash
git clone https://github.com/abhix4/grainly-icons.git
cd grainly-icons
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Registry previews

Commands default to the deployed registry at `https://grainlyicons.abhii.space/r`. When testing icons before deployment, point `NEXT_PUBLIC_GRAINLY_REGISTRY_URL` in `.env.local` at a publicly accessible registry directory before starting or building Next.js. The configured address is embedded in copied commands and the docs. For example, this snapshot contains the 224 icons verified with Next.js and Vite.

```dotenv
NEXT_PUBLIC_GRAINLY_REGISTRY_URL=https://raw.githubusercontent.com/abhix4/grainly-icons/8956c94e2fc060ddfa7e394b9eb361f2c820f44c/public/r
```

### Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Next.js development server. |
| `npm run lint` | Run ESLint. |
| `npm run build` | Create a production build. |
| `npm run start` | Serve the production build after running `npm run build`. |
| `npm run landscape:build` | Recreate the responsive day and night artwork in `public/`. |
| `npm run icons:build` | Generate the dot masks from the installed Lucide outlines. |
| `npm run test` | Check the icon list, shadcn entries, command formats and search behavior. |
| `npm run registry:build` | Regenerate `registry.json` and the per-icon files in `public/r/`. |

## Project guide

| Path | Purpose |
| --- | --- |
| `app/page.tsx` | Home page, search, and icon collection. |
| `app/docs/page.tsx` | Project documentation page. |
| `app/globals.css` | Site-wide styles and responsive layouts. |
| `components/` | Shared UI, including the navigation and icon cards. |
| `icons/` | Icon components and the `ICON_LIST` used by the website. |
| `utils/pixel-icon.tsx` | Shared SVG renderer and hover animation. |
| `scripts/build-icons.ts` | Samples Lucide paths into compact 24 × 24 dot masks. |
| `registry.json` | Complete shadcn-compatible registry. |
| `public/r/` | Individual installable registry entries. |
| `scripts/build-registry.ts` | Generates the registry from `icons/`. |

The icon files and registry are generated. After changing dot sampling, run `npm run icons:build`. After changing icons or the shared renderer, run `npm run registry:build` and `npm test`.

## Contributing

Bug reports, documentation improvements, UI refinements, and new icons are welcome. For a substantial change, open an issue first so the approach can be discussed.

### Development workflow

1. Fork the repository and create a focused branch, for example `fix/search-empty-state` or `feat/new-icon`.
2. Install dependencies with `npm ci`.
3. Make the smallest change that addresses the issue.
4. Run the following checks.

   ```bash
   npm test
   npm run lint
   npm run build
   ```

5. For icon changes, regenerate and verify the registry.

   ```bash
   npm run registry:build
   npm test
   ```

6. Open a pull request describing the change and the checks you ran. Include a screenshot for visual changes.

### Adding an icon

1. Choose an icon that is not already in the collection. Check the [Lucide icon catalog](https://lucide.dev/icons/) and search the website.
2. Generate the component with `npm run icons:build -- <icon-name>`, using the kebab-case Lucide name.
3. Add the component import and its matching kebab-case title to `icons/index.ts`. The title must match the component filename because it is used for search and registry URLs.
4. Add its category and search aliases to `lib/icon-search.ts`, then regenerate the registry.

   ```bash
   npm run registry:build
   npm test
   ```

5. Confirm the icon appears in the website, its `public/r/<icon-name>.json` entry exists, and the registry has no missing-icon warnings. Run `npm run lint` and `npm run build`.

### Pull request checklist

- Keep changes focused and follow existing TypeScript, React, and CSS patterns.
- Keep `icons/index.ts`, `registry.json`, and `public/r/` in sync when changing icons.
- Do not commit generated files unrelated to your change.
- Describe any user-facing changes and note any limitations.
- Report the validation commands you ran.

## License

See [LICENSE-LUCIDE](./LICENSE-LUCIDE) for the Lucide and Feather icon licenses.

This repository does not currently include a `LICENSE` file, so a license for the Grainly project has not been specified. Do not assume that project files are available for reuse under a license that has not been declared.
