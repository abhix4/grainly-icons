"use client";

import type { ElementType } from "react";
import { Dialog } from "radix-ui";
import { X } from "lucide-react";
import { getCategory } from "@/lib/icon-search";
import Installation from "./installation";
import CodeBlock from "./code-block";

interface IconPreviewProps {
  title: string;
  icon: ElementType;
  onClose: () => void;
}

export default function IconPreview({ title, icon: Icon, onClose }: IconPreviewProps) {
  const name = title
    .split("-")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join("");
  const usage = `import ${name} from "@/icons/${title}";\n\n<${name} />`;

  return (
    <Dialog.Portal>
      <Dialog.Overlay className="overlay" />
      <Dialog.Content className="preview" onCloseAutoFocus={onClose}>
        <div className="preview-heading">
          <div>
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Description>{getCategory(title)}</Dialog.Description>
          </div>
          <Dialog.Close className="close" aria-label="Close preview">
            <X size={19} />
          </Dialog.Close>
        </div>
        <div className="preview-art">
          <Icon />
        </div>
        <Installation title={title} heading="Installation" />
        <h3>Usage</h3>
        <CodeBlock code={usage} label="usage example" />
      </Dialog.Content>
    </Dialog.Portal>
  );
}
