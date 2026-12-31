"use client";

import { memo, useState, type ElementType } from "react";
import { Bookmark, Copy, Check } from "lucide-react";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { PixelIconCardHoverContext } from "@/utils/pixel-icon";
import { usePackageManager } from "./package-manager-provider";
import { getIconCommand } from "@/lib/package-manager";
import { getCategory } from "@/lib/icon-search";

interface IconBoxProps {
  icon: ElementType;
  title: string;
  list: boolean;
  saved: boolean;
  active: boolean;
  selected: boolean;
  onNavigate: (title: string) => void;
  onSave: (name: string) => void;
  onPreview: (name: string, selectCommand?: boolean) => void;
  onClose: () => void;
}

export default memo(function IconBox({
  icon: Icon,
  title,
  list,
  active,
  selected,
  onNavigate,
  saved,
  onSave,
  onPreview,
  onClose,
}: IconBoxProps) {
  const { copy, copiedText, error } = useCopyToClipboard();
  const { packageManager, namedRegistry } = usePackageManager();
  const [hovered, setHovered] = useState(false);
  const command = getIconCommand(packageManager, title, namedRegistry);

  return (
    <div
      className="icon-card"
      onFocus={() => onNavigate(title)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        tabIndex={active ? 0 : -1}
        className="icon-stage"
        aria-label={`Preview ${title}`}
        aria-expanded={selected}
        aria-controls={selected ? "icon-editor" : undefined}
        onClick={selected ? onClose : () => onPreview(title)}
      >
        <PixelIconCardHoverContext.Provider value={hovered}>
          <Icon size={list ? 32 : 40} />
        </PixelIconCardHoverContext.Provider>
        {list && <span className="icon-title">{title}</span>}
        {list && <span className="icon-category">{getCategory(title)}</span>}
      </button>
      {list && (
        <>
          <button
            tabIndex={active ? 0 : -1}
            className="card-action save"
            aria-label={`Save ${title}`}
            aria-pressed={saved}
            onClick={() => onSave(title)}
          >
            <Bookmark size={15} fill={saved ? "currentColor" : "none"} />
          </button>
          <button
            tabIndex={active ? 0 : -1}
            className="card-action quick-copy"
            aria-label={`Copy installation command for ${title}`}
            data-feedback={copiedText === command || !!error}
            onClick={async () => {
              if (!(await copy(command))) onPreview(title, true);
            }}
          >
            {copiedText === command ? <Check size={15} /> : <Copy size={15} />}
            <span role="status" className="sr-only">
              {error ? "Copy failed" : copiedText === command ? "Copied" : ""}
            </span>
          </button>
        </>
      )}
      {!list && saved && <Bookmark className="saved-mark" size={12} fill="currentColor" />}
    </div>
  );
});
