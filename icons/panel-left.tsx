import { PixelIcon } from "@/utils/base-icon";

const SVG = `<svg class="lucide lucide-panel-left" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M9 3v18" /></svg>`;

export default function PanelLeft() {
  return (
    <PixelIcon
      svgString={SVG}
      size={50}
    />
  );
}
