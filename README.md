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
- Preview icons in light or dark mode and open an icon to see React usage examples.
- Hover over an icon to animate its dots. The renderer respects reduced motion preferences.
- Copy a shadcn CLI install command for an individual icon.
- Install icons as local React components from the public registry.

![Grainly icon library](./public/og-image.png)

## Use an icon

Install an icon and its runtime dependency with the shadcn CLI:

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

Icons are default-exported React components:

```tsx
import Activity from "@/icons/activity";

export default function Example() {
  return <Activity />;
}
```

The registry installs the selected icon and the shared pixel renderer. Icon components currently render at 50 pixels and do not accept SVG props such as `className`; to change an icon's size, edit its `size` value in the installed component. They inherit the surrounding text color.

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

### Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Next.js development server. |
| `npm run lint` | Run ESLint. |
| `npm run build` | Create a production build. |
| `npm run start` | Serve the production build; run `npm run build` first. |
| `npm run registry:build` | Regenerate `registry.json` and the per-icon files in `public/r/`. |

## Project guide

| Path | Purpose |
| --- | --- |
| `app/page.tsx` | Home page, search, and icon collection. |
| `app/docs/page.tsx` | Project documentation page. |
| `app/globals.css` | Site-wide styles and responsive layouts. |
| `components/` | Shared UI, including the navigation and icon cards. |
| `icons/` | Icon components and the `ICON_LIST` used by the website. |
| `utils/base-icon.tsx` | Shared SVG-to-pixel renderer and hover animation. |
| `registry.json` | Complete shadcn-compatible registry. |
| `public/r/` | Individual installable registry entries. |
| `scripts/build-registry.ts` | Generates the registry from `icons/`. |

The registry is generated output. Make changes to the icon components or `icons/index.ts`, then run `npm run registry:build` instead of editing registry JSON by hand.

## Contributing

Bug reports, documentation improvements, UI refinements, and new icons are welcome. For a substantial change, open an issue first so the approach can be discussed.

### Development workflow

1. Fork the repository and create a focused branch, for example `fix/search-empty-state` or `feat/new-icon`.
2. Install dependencies with `npm ci`.
3. Make the smallest change that addresses the issue.
4. Run the checks relevant to your change:

   ```bash
   npm run lint
   npm run build
   ```

5. For icon changes, regenerate and verify the registry:

   ```bash
   npm run registry:build
   ```

6. Open a pull request describing the change and the checks you ran. Include a screenshot for visual changes.

### Adding an icon

1. Choose an icon that is not already in the collection. Check the [Lucide icon catalog](https://lucide.dev/icons/) and search the website.
2. Add `icons/<icon-name>.tsx` using kebab-case for the filename and a PascalCase default-exported React component. Use a valid SVG string and render it with `PixelIcon` from `@/utils/base-icon`.
3. Add the component import and its matching kebab-case title to `icons/index.ts`. The title must match the component filename because it is used for search and registry URLs.
4. Add its category and search aliases to `lib/icon-search.ts`, then regenerate the registry:

   ```bash
   npm run registry:build
   ```

5. Confirm the icon appears in the website, its `public/r/<icon-name>.json` entry exists, and the registry has no missing-icon warnings. Run `npm run lint` and `npm run build`.

### Pull request checklist

- Keep changes focused and follow existing TypeScript, React, and CSS patterns.
- Keep `icons/index.ts`, `registry.json`, and `public/r/` in sync when changing icons.
- Do not commit generated files unrelated to your change.
- Describe any user-facing changes and note any limitations.
- Report the validation commands you ran; do not claim checks that were not run.

## License

See [LICENSE-LUCIDE](./LICENSE-LUCIDE) for the Lucide and Feather icon licenses.

This repository does not currently include a `LICENSE` file, so a license for the Grainly project has not been specified. Do not assume that project files are available for reuse under a license that has not been declared.
