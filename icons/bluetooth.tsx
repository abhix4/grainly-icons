import { PixelIcon } from "@/utils/base-icon";

const SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-bluetooth" aria-hidden="true"><path d="m7 7 10 10-5 5V2l5 5L7 17"></path></svg>`;

export default function Bluetooth() {
  return <PixelIcon svgString={SVG} size={50} />;
}
