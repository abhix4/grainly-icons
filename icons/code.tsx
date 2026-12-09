import { PixelIcon } from "@/utils/base-icon";

const SVG = `<svg class="lucide lucide-code" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="m16 18 6-6-6-6" /><path d="m8 6-6 6 6 6" /></svg>`;

export default function Code() {
  return (
    <PixelIcon
      svgString={SVG}
      size={50}
    />
  );
}
