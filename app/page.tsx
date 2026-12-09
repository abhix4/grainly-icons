'use client'
import { useState } from "react";
import { animate, motion, useReducedMotion } from "motion/react";
import IconBox from "@/components/icon-box";
import PackageManagerSelector from "@/components/package-manager-selector";
import { ICON_LIST } from "@/icons";

export default function Page() {
  const [query, setQuery] = useState("");
  const reducedMotion = useReducedMotion();
  const filteredIcons = ICON_LIST.filter((icon) =>
    icon.title.toLowerCase().includes(query.trim().toLowerCase())
  );

  const browseCollection = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const target = document.getElementById("icons");
    if (!target) return;

    const navOffset = 58;
    const top = target.getBoundingClientRect().top + window.scrollY - navOffset;
    if (reducedMotion) {
      window.scrollTo({ top, behavior: "auto" });
      return;
    }

    animate(window.scrollY, top, {
      type: "spring",
      stiffness: 860,
      damping: 36,
      mass: 0.42,
      onUpdate: (value) => window.scrollTo(0, value),
    });
  };

  return (
   <main>
      <section className="grainly-hero" aria-labelledby="hero-title">
        <div className="grainly-hero-center">
          <div className="grainly-release" id="about">
            <span>Open source</span>
            <span aria-hidden="true">·</span>
            <span>Grained from Lucide</span>
          </div>
          <h1 id="hero-title" className="grainly-headline">
            <span>Icons that feel like</span>
            <span>
              <em>pixels.</em>
            </span>
          </h1>
          <p className="grainly-description">
            A growing collection of handmade grainy icons for modern interfaces.
          </p>
          <div className="grainly-actions" id="install">
            <motion.a
              className="grainly-library-link"
              href="#icons"
              onClick={browseCollection}
              whileHover={reducedMotion ? undefined : { y: -2, scale: 1.025 }}
              whileTap={reducedMotion ? undefined : { scale: 0.91, y: 1 }}
              transition={{ type: "spring", stiffness: 820, damping: 18, mass: 0.42 }}
            >
              <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <rect x="2.75" y="2.75" width="4.5" height="4.5" rx="1" />
                <rect x="10.75" y="2.75" width="4.5" height="4.5" rx="1" />
                <rect x="2.75" y="10.75" width="4.5" height="4.5" rx="1" />
                <rect x="10.75" y="10.75" width="4.5" height="4.5" rx="1" />
              </svg>
              Browse icons
            </motion.a>
          </div>
        </div>
      </section>

      <section className="grainly-library" id="icons">
        <div className="grainly-library-head">
          <div>
            <p className="grainly-eyebrow">Icon library</p>
            <h2>Browse the collection</h2>
          </div>
          <div className="grainly-library-tools">
            <PackageManagerSelector className="grainly-library-package-manager" />
            <label className="grainly-search">
              <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <circle cx="7.75" cy="7.75" r="4.25" />
                <path d="m11 11 3.25 3.25" />
              </svg>
              <span className="sr-only">Search icons</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search icons"
              />
              <span className="grainly-count">{filteredIcons.length}</span>
            </label>
          </div>
        </div>
        <div className="grainly-grid">
          {filteredIcons.map((icon) => (
            <IconBox icon={icon.icon} title={icon.title} key={icon.title}/>
          ))}
        </div>
        {filteredIcons.length === 0 && (
          <p className="grainly-empty">No icons match &quot;{query}&quot;.</p>
        )}
      </section>
   </main>
  );
}
