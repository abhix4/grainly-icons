"use client";

import { Check, Copy } from "lucide-react";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";

export default function CodeBlock({ code, label }: { code: string; label: string }) {
  const { copy, copiedText, error } = useCopyToClipboard();

  return (
    <div className="code-block">
      <pre>
        <code>{code}</code>
      </pre>
      <button aria-label={`Copy ${label}`} title={`Copy ${label}`} onClick={() => copy(code)}>
        {copiedText === code ? <Check size={16} /> : <Copy size={16} />}
      </button>
      <span role="status">
        {error ? "Select the text to copy manually" : copiedText === code ? "Copied" : ""}
      </span>
    </div>
  );
}
