"use client";

import { useState, type ElementType } from "react";
import { Bookmark, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { getCategory } from "@/lib/icon-search";
import Installation from "./installation";
import CodeBlock from "./code-block";

interface IconPreviewProps {
  title: string;
  icon: ElementType;
  saved: boolean;
  onSave: () => void;
  onMove?: (direction: number) => void;
  onClose: () => void;
}

const sizes = [24, 32, 48, 64, 96];
const colors = {
  Inherit: "currentColor",
  Orange: "#ff5015",
  Blue: "#3375e7",
  Violet: "#8957e8",
  Green: "#01986f",
};

export default function IconPreview({
  title,
  icon: Icon,
  saved,
  onSave,
  onMove,
  onClose,
}: IconPreviewProps) {
  const [size, setSize] = useState(96);
  const [color, setColor] = useState(colors.Blue);
  const name = title
    .split("-")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join("");
  const colorProp = color === colors.Inherit ? "" : ` color="${color}"`;
  const usage = `import ${name} from "@/icons/${title}";\n\n<${name} size={${size}}${colorProp} />`;

  return (
    <Dialog.Portal>
      <Dialog.Overlay className="overlay" />
      <Dialog.Content
        className="preview"
        onCloseAutoFocus={onClose}
        onKeyDown={(event) => {
          if (
            !onMove ||
            event.metaKey ||
            event.altKey ||
            event.ctrlKey ||
            window.getSelection()?.toString()
          )
            return;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            onMove(event.key === "ArrowRight" ? 1 : -1);
          }
        }}
      >
        <div className="preview-heading">
          <div aria-live="polite">
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Description>{getCategory(title)}</Dialog.Description>
          </div>
          <Dialog.Close className="close" aria-label="Close preview">
            <X size={18} />
          </Dialog.Close>
          <button
            className="save-preview"
            aria-pressed={saved}
            onClick={onSave}
            title={saved ? "Remove from saved" : "Save icon"}
            aria-label="Save icon"
          >
            <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
          </button>
        </div>
        <div className="preview-layout">
          <div className="preview-design">
            <div className="preview-art">
              <Icon key={title} size={size} color={color} />
              {onMove && (
                <>
                  <button
                    aria-label="Previous icon"
                    aria-keyshortcuts="ArrowLeft"
                    onClick={() => onMove(-1)}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    aria-label="Next icon"
                    aria-keyshortcuts="ArrowRight"
                    onClick={() => onMove(1)}
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
            </div>
            <div className="customize">
              <div role="group" className="sizes" aria-label="Icon size">
                {sizes.map((pixels) => (
                  <button
                    key={pixels}
                    aria-pressed={pixels === size}
                    onClick={() => setSize(pixels)}
                    aria-label={`${pixels} pixels`}
                  >
                    {pixels}
                  </button>
                ))}
                <span>px</span>
              </div>
              <div role="group" className="swatches" aria-label="Icon color">
                {Object.entries(colors).map(([label, value]) => (
                  <button
                    key={label}
                    title={label}
                    aria-label={label}
                    aria-pressed={value === color}
                    onClick={() => setColor(value)}
                  >
                    <span style={{ backgroundColor: value }} />
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="preview-code">
            <Installation title={title} mode="preview" />
            <h3>Usage</h3>
            <CodeBlock code={usage} label="usage example" />
          </div>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  );
}
