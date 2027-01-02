"use client";

import { useRef, useState, type ElementType, type Ref } from "react";
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CodeXml,
  Terminal,
  X,
} from "lucide-react";

import { getCategory } from "@/lib/icon-search";
import { getIconCommand } from "@/lib/package-manager";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { usePackageManager } from "./package-manager-provider";
import PackageManagerSelector from "./package-manager-selector";
import { RegistryOption } from "./installation";

interface IconPreviewProps {
  ref: Ref<HTMLElement>;
  title: string;
  icon: ElementType;
  saved: boolean;
  onSave: () => void;
  onMove?: (direction: number) => void;
  onClose: () => void;
}

const sizes = [16, 20, 24, 32, 40, 48, 64, 96];
const colors = {
  Inherit: "currentColor",
  Orange: "#ff5015",
  Blue: "#3375e7",
  Violet: "#8957e8",
  Green: "#01986f",
};

// Reveal the exact text for manual copying if the browser blocks the clipboard.
export function selectSnippet(source: HTMLDetailsElement | null, snippet: "command" | "usage") {
  if (!source) return;
  source.open = true;
  const code = source.querySelector("." + snippet);
  if (code) {
    window.getSelection()?.selectAllChildren(code);
    code.scrollIntoView({ block: "nearest" });
  }
}

function CopyActions({ title, usage }: { title: string; usage: string }) {
  const { packageManager, namedRegistry } = usePackageManager();
  const command = getIconCommand(packageManager, title, namedRegistry);
  const { copy, copiedText, error } = useCopyToClipboard();
  const source = useRef<HTMLDetailsElement>(null);

  async function copyCode(value: string) {
    if (!(await copy(value))) selectSnippet(source.current, value === command ? "command" : "usage");
  }

  return (
    <>
      <div className="preview-code">
        <h3>Install with shadcn</h3>
        <PackageManagerSelector />
        <RegistryOption showLink />
        <div className="copy-actions">
          <button aria-label="Copy installation command" onClick={() => copyCode(command)}>
            {copiedText === command ? (
              <>
                <Check size={16} />
                Copied
              </>
            ) : (
              <>
                <Terminal size={16} />
                Copy command
              </>
            )}
          </button>
          <button aria-label="Copy usage example" onClick={() => copyCode(usage)}>
            {copiedText === usage ? (
              <>
                <Check size={16} />
                Copied
              </>
            ) : (
              <>
                <CodeXml size={16} />
                Copy JSX
              </>
            )}
          </button>
        </div>
        <span role="status" className={error ? "copy-error" : "sr-only"}>
          {error ? "Copy the selected text manually" : copiedText ? "Copied" : ""}
        </span>
      </div>
      <details
        className="source"
        ref={source}
        onToggle={(event) => {
          if (event.currentTarget.open && !window.getSelection()?.toString()) {
            event.currentTarget.scrollIntoView({ block: "nearest" });
          }
        }}
      >
        <summary>
          <span>Show code</span>
          <span>Hide code</span>
          <ChevronDown size={15} />
        </summary>
        <pre>
          <code className="command">{command}</code>
        </pre>
        <pre>
          <code className="usage">{usage}</code>
        </pre>
      </details>
    </>
  );
}

export default function IconPreview({
  ref,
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
    <section
      id="icon-editor"
      aria-labelledby="preview-title"
      ref={ref}
      tabIndex={-1}
      className="preview"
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
          <h2 id="preview-title">{title}</h2>
          <p>{getCategory(title)}</p>
        </div>
        <button onClick={onClose} className="close" aria-label="Close preview">
          <X size={18} />
        </button>
        <button className="save-preview" aria-pressed={saved} onClick={onSave} aria-label="Save icon">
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
                <button aria-label="Next icon" aria-keyshortcuts="ArrowRight" onClick={() => onMove(1)}>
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
        <CopyActions title={title} usage={usage} />
      </div>
    </section>
  );
}
