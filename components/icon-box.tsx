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
  onSave: (name: string) => void;
  onPreview: (name: string) => void;
}

export default memo(function IconBox({
  icon: Icon,
  title,
  list,
  saved,
  onSave,
  onPreview,
}: IconBoxProps) {
  const { copy, copiedText, error } = useCopyToClipboard();
  const { packageManager, namedRegistry } = usePackageManager();
  const [hovered, setHovered] = useState(false);
  const command = getIconCommand(packageManager, title, namedRegistry);

  return (
    <div
      className="icon-card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        className="icon-stage"
        aria-label={`Preview ${title}`}
        aria-haspopup="dialog"
        onClick={() => onPreview(title)}
        title={title}
      >
        <PixelIconCardHoverContext.Provider value={hovered}>
          <Icon size={list ? 40 : 48} />
        </PixelIconCardHoverContext.Provider>
        <span className={title.length >= 18 ? "icon-title long" : "icon-title"}>{title}</span>
        {list && <span className="icon-category">{getCategory(title)}</span>}
      </button>
      <button
        className="card-action save"
        aria-label={`Save ${title}`}
        aria-pressed={saved}
        title={saved ? "Remove from saved" : "Save icon"}
        onClick={() => onSave(title)}
      >
        <Bookmark size={15} fill={saved ? "currentColor" : "none"} />
      </button>
      <button
        className="card-action quick-copy"
        aria-label={`Copy installation command for ${title}`}
        title={`Copy ${packageManager} command${namedRegistry ? " with @grainly" : ""}`}
        data-feedback={copiedText === command || !!error}
        onClick={async () => {
          if (!(await copy(command))) onPreview(title);
        }}
      >
        {copiedText === command ? <Check size={15} /> : <Copy size={15} />}
        <span role="status">{error ? "Copy failed" : copiedText === command ? "Copied" : ""}</span>
      </button>
    </div>
  );
});
