import { PixelIcon } from "@/utils/base-icon";

const SVG = `<svg class="lucide lucide-x" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>`;

export default function X() {
  return (
    <PixelIcon
      svgString={SVG}
      size={50}
    />
  );
}
