"use client";
import { useEffect, useRef, useState } from "react";

export const useCopyToClipboard = () => {
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    },
    [],
  );

  const copy = async (text: string) => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
    setCopiedText(null);
    setError(null);

    const fail = (message: string) => {
      setError(message);
      resetTimer.current = setTimeout(() => setError(null), 3000);
    };

    if (!navigator.clipboard) {
      fail("Clipboard API not available");
      return false;
    }

    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(text);
      setError(null);
      // Reset success message after 2 seconds
      resetTimer.current = setTimeout(() => setCopiedText(null), 2000);
      return true;
    } catch {
      fail("Failed to copy");
      return false;
    }
  };

  return { copy, copiedText, error };
};
