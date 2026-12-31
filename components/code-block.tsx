"use client";

import { Check, Copy } from "lucide-react";
import { useRef } from "react";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";

export default function CodeBlock({ code, label }: { code: string; label: string }) {
  const { copy, copiedText, error } = useCopyToClipboard();
  const source = useRef<HTMLElement>(null);

  async function copyCode() {
    if (await copy(code)) return;
    const selection = window.getSelection();
    if (source.current && selection) selection.selectAllChildren(source.current);
  }

  return (
    <div className="code-block">
      <pre>
        <code ref={source}>{code}</code>
      </pre>
      <button aria-label={`Copy ${label}`} onClick={copyCode}>
        {copiedText === code ? <Check size={16} /> : <Copy size={16} />}
      </button>
      <span role="status" className={error ? "copy-error" : "sr-only"}>
        {error ? "Copy the selected text manually" : copiedText === code ? "Copied" : ""}
      </span>
    </div>
  );
}
