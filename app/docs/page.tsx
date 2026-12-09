"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ICON_LIST } from "@/icons";
import PackageManagerSelector from "@/components/package-manager-selector";
import { usePackageManager } from "@/components/package-manager-provider";
import { getInstallCommand } from "@/lib/package-manager";

const USAGE_CODE = `import { Activity } from "@/icons/activity"

export default function Example() {
  return <Activity className="size-6" />
}`;

export default function DocsPage() {
  const [copied, setCopied] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState("installation");
  const { packageManager } = usePackageManager();
  const reducedMotion = useReducedMotion();
  const ease = [0.23, 1, 0.32, 1] as const;
  const installCommand = getInstallCommand(
    packageManager,
    "https://grainlyicons.abhii.space/r/activity.json"
  );

  useEffect(() => {
    const sections = ["installation", "usage", "props", "browse"]
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);

    const updateActiveSection = () => {
      let current = sections[0]?.id ?? "installation";
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= 148) current = section.id;
      }
      setActiveSection(current);
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    return () => window.removeEventListener("scroll", updateActiveSection);
  }, []);

  const copy = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied((current) => (current === key ? null : current)), 1800);
    } catch {
      setCopied(null);
    }
  };

  const reveal = (delay: number) => reducedMotion
    ? {}
    : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, delay, ease } };

  return (
    <main className="grainly-docs">
      <div className="grainly-docs-layout">
        <aside className="grainly-docs-toc" aria-label="Documentation sections">
          <nav>
            <p>On this page</p>
            <a href="#installation" aria-current={activeSection === "installation" ? "location" : undefined}>Installation</a>
            <a href="#usage" aria-current={activeSection === "usage" ? "location" : undefined}>Usage</a>
            <a href="#props" aria-current={activeSection === "props" ? "location" : undefined}>Props</a>
            <a href="#browse" aria-current={activeSection === "browse" ? "location" : undefined}>Browse icons</a>
          </nav>
        </aside>

        <article>
          <motion.header className="grainly-docs-header" {...reveal(0.04)}>
            <h1>Docs</h1>
            <div className="grainly-docs-subtitle">
              <code>grainly-icons</code>
              <span aria-hidden="true">·</span>
              <span>{ICON_LIST.length} SVGs</span>
              <span aria-hidden="true">·</span>
              <span>open source</span>
            </div>
            <p className="grainly-docs-lead">
              Pixel-inspired icons for React. Add individual icons with the shadcn/cli,
              or browse the complete collection.
            </p>
          </motion.header>

          <motion.section id="installation" className="grainly-docs-section" {...reveal(0.12)}>
            <h2>Installation</h2>
            <p>
              Add an icon directly from the Grainly registry. Choose an icon in the library
              or replace <code>activity</code> with another icon name.
            </p>
            <PackageManagerSelector />
            <div className="grainly-code-block" data-copied={copied === "install" ? "true" : undefined}>
              <code>{installCommand}</code>
              <motion.button
                type="button"
                aria-label="Copy installation command"
                title="Copy installation command"
                onClick={() => copy(installCommand, "install")}
                whileTap={reducedMotion ? undefined : { scale: 0.88 }}
              >
                <span className="grainly-copy-icon" aria-hidden="true">
                  <svg className="grainly-copy-sheets" viewBox="0 0 18 18" fill="none">
                    <rect x="6" y="6" width="9" height="9" rx="1.75" />
                    <path d="M11.5 3.75A1.75 1.75 0 0 0 9.75 2H4a2 2 0 0 0-2 2v5.75a1.75 1.75 0 0 0 1.75 1.75" />
                  </svg>
                  <svg className="grainly-copy-check" viewBox="0 0 18 18" fill="none">
                    <path d="m4 9.25 3.25 3.25L14 5.75" />
                  </svg>
                </span>
              </motion.button>
            </div>
          </motion.section>

          <motion.section id="usage" className="grainly-docs-section" {...reveal(0.18)}>
            <h2>Usage</h2>
            <p>Import the icon and use it like any React component.</p>
            <div className="grainly-code-block" data-copied={copied === "usage" ? "true" : undefined}>
              <pre><code>{USAGE_CODE}</code></pre>
              <motion.button
                type="button"
                aria-label="Copy usage example"
                title="Copy usage example"
                onClick={() => copy(USAGE_CODE, "usage")}
                whileTap={reducedMotion ? undefined : { scale: 0.88 }}
              >
                <span className="grainly-copy-icon" aria-hidden="true">
                  <svg className="grainly-copy-sheets" viewBox="0 0 18 18" fill="none">
                    <rect x="6" y="6" width="9" height="9" rx="1.75" />
                    <path d="M11.5 3.75A1.75 1.75 0 0 0 9.75 2H4a2 2 0 0 0-2 2v5.75a1.75 1.75 0 0 0 1.75 1.75" />
                  </svg>
                  <svg className="grainly-copy-check" viewBox="0 0 18 18" fill="none">
                    <path d="m4 9.25 3.25 3.25L14 5.75" />
                  </svg>
                </span>
              </motion.button>
            </div>
          </motion.section>

          <motion.section id="props" className="grainly-docs-section" {...reveal(0.24)}>
            <h2>Props</h2>
            <p>Every icon supports the standard SVG attributes.</p>
            <div className="grainly-props">
              <div><code>className</code><span>CSS classes such as <code>size-6</code> or custom sizing.</span></div>
              <div><code>size</code><span>Optional numeric width and height.</span></div>
              <div><code>color</code><span>SVG stroke color. Defaults to <code>currentColor</code>.</span></div>
            </div>
          </motion.section>

          <motion.section id="browse" className="grainly-docs-section" {...reveal(0.30)}>
            <h2>Browse icons</h2>
            <p>Explore every icon and copy its shadcn/cli command.</p>
            <Link href="/#icons" className="grainly-docs-link">
              Open icon library
              <span aria-hidden="true">→</span>
            </Link>
          </motion.section>
        </article>
      </div>
    </main>
  );
}
