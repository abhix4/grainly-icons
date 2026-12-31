"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { Sun, Moon } from "lucide-react";
import { usePathname } from "next/navigation";
import Github from "./github";

function subscribeTheme(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

function toggleTheme() {
  const dark = document.documentElement.classList.toggle("dark");
  try {
    localStorage.setItem("grainly-theme", dark ? "dark" : "light");
  } catch {
    // The theme can still be changed when browser storage is disabled.
  }
}

export default function Navbar() {
  const dark = useSyncExternalStore(
    subscribeTheme,
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );
  const docs = usePathname().startsWith("/docs");

  return (
    <nav aria-label="Primary" className="site-nav">
      <div className="wrap nav-inner">
        <Link href="/" className="brand" aria-label="Grainly home">
          <Image width={34} height={34} alt="" src="/grainly.svg" />
          Grainly
        </Link>
        <Link href="/#icons" aria-current={!docs ? "page" : undefined}>
          Icons
        </Link>
        <Link href="/docs" aria-current={docs ? "page" : undefined}>
          Docs
        </Link>
        <Github />
        <button
          className="theme"
          aria-label="Toggle dark mode"
          aria-pressed={dark}
          title={dark ? "Switch to light mode" : "Switch to dark mode"}
          onClick={toggleTheme}
        >
          <Moon size={18} />
          <Sun size={18} />
        </button>
      </div>
    </nav>
  );
}
