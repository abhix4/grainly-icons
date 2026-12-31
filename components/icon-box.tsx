"use client";

import { memo, useRef, useState, type ElementType } from "react";
import { ChevronRight, Copy, Check, CircleAlert } from "lucide-react";
import IconPreview from "./icon-preview";
import { Dialog } from "radix-ui";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { PixelIconCardHoverContext } from "@/utils/base-icon";
import { usePackageManager } from "@/components/package-manager-provider";
import { getIconCommand } from "@/lib/package-manager";
import { getCategory } from "@/lib/icon-search";

interface IconBoxProps {
  icon: ElementType;
  title: string;
  list: boolean;
}

export default memo(function IconBox({ icon: Icon, title, list }: IconBoxProps) {
  const { copy, copiedText, error } = useCopyToClipboard();
  const { packageManager } = usePackageManager();
  const [hovered, setHovered] = useState(false);
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <div
      className="icon-card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        ref={trigger}
        className="icon-stage"
        aria-label={`Preview ${title}`}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        title={title}
      >
        <PixelIconCardHoverContext.Provider value={hovered && !open}>
          <Icon />
        </PixelIconCardHoverContext.Provider>
        <span className="icon-title">{title}</span>
        {list && (
          <>
            <span className="icon-category">{getCategory(title)}</span>
            <ChevronRight className="icon-chevron" size={16} />
          </>
        )}
      </button>
      {open && (
        <Dialog.Root open onOpenChange={setOpen}>
          <IconPreview icon={Icon} title={title} onClose={() => trigger.current?.focus()} />
        </Dialog.Root>
      )}
      <button
        className="quick-copy"
        aria-label={`Copy installation command for ${title}`}
        title={`Copy ${packageManager} command`}
        data-feedback={!!copiedText || !!error}
        onClick={() => copy(getIconCommand(packageManager, title))}
      >
        {error ? <CircleAlert size={15} /> : copiedText ? <Check size={15} /> : <Copy size={15} />}
        <span role="status">{error ? "Copy failed" : copiedText ? "Copied" : ""}</span>
      </button>
    </div>
  );
});
