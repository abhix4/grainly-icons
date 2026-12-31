"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, ArrowDownUp, Search, SearchX, LayoutGrid, List, Layers, X } from "lucide-react";
import { ICON_LIST } from "@/icons";
import { matchesQuery, getCategory, CATEGORIES } from "@/lib/icon-search";
import IconBox from "@/components/icon-box";
import GrainWave from "@/components/grain-wave";
import SelectMenu from "@/components/select-menu";

const FEATURED = [
  "heart",
  "star",
  "zap",
  "bell",
  "search",
  "house",
  "user",
  "settings",
  "camera",
  "music",
  "cloud",
  "mail",
  "sun",
  "moon",
  "bookmark",
  "folder",
  "smile",
  "globe",
  "rocket",
  "coffee",
  "headphones",
  "layers",
  "calendar",
  "image",
  "send",
  "lock",
  "package",
  "feather",
  "compass",
  "code",
  "sparkles",
  "shopping-cart",
];
const rank = new Map(FEATURED.map((name, i) => [name, i]));
const icons = [...ICON_LIST].sort(
  (a, b) =>
    (rank.get(a.title) ?? FEATURED.length) - (rank.get(b.title) ?? FEATURED.length) ||
    a.title.localeCompare(b.title),
);

const categories = ["All categories", ...CATEGORIES];
const orders = ["Featured", "A to Z", "Z to A"];

export default function Page() {
  const library = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [order, setOrder] = useState(orders[0]);
  const [list, setList] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        event.key === "/" &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        document.activeElement !== input.current &&
        !document.querySelector('[role="dialog"],[role="listbox"]')
      ) {
        event.preventDefault();
        input.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Keep the first result visible when filtering from the sticky toolbar.
  useEffect(() => {
    const section = library.current;
    if (section && section.getBoundingClientRect().top < 0) {
      section.scrollIntoView({ block: "start" });
    }
  }, [category, query, order, list]);

  const filtered = icons.filter(
    ({ title }) =>
      (category === categories[0] || getCategory(title) === category) && matchesQuery(title, query),
  );
  if (order !== orders[0]) {
    filtered.sort((a, b) => a.title.localeCompare(b.title));
    if (order === orders[2]) filtered.reverse();
  }

  return (
    <main className="wrap">
      <section className="hero" aria-labelledby="title">
        <div>
          <h1 id="title">
            Grainly <span>Icons</span>
          </h1>
          <p>
            <span className="intro">A collection of </span>
            {icons.length} animated dot-matrix icons for React.
            <br />
            Built on Lucide, ready for shadcn.
          </p>
          <Link className="primary" href="/docs">
            Get started <ArrowRight size={16} />
          </Link>
        </div>
        <GrainWave />
      </section>
      <section ref={library} id="icons" aria-label="Icon library">
        <div className="tools">
          <div className="search">
            <label htmlFor="icon-search" aria-label="Focus search">
              <Search size={20} />
            </label>
            <input
              id="icon-search"
              ref={input}
              type="search"
              value={query}
              aria-label="Search icons"
              aria-keyshortcuts="/"
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setQuery("");
              }}
              placeholder="Search icons..."
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  input.current?.focus();
                }}
              >
                <X size={17} />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </div>
          <SelectMenu
            label="Category"
            options={categories}
            value={category}
            onChange={setCategory}
            icon={Layers}
          />
          <div className="view" role="group" aria-label="View">
            <button aria-label="Grid view" aria-pressed={!list} onClick={() => setList(false)}>
              <LayoutGrid size={18} />
            </button>
            <button aria-label="List view" aria-pressed={list} onClick={() => setList(true)}>
              <List size={19} />
            </button>
          </div>
        </div>
        <div className="library-heading">
          <h2 aria-live="polite">
            {query ? "Search results" : category === categories[0] ? "All icons" : category}
            <span>{filtered.length}</span>
          </h2>
          <SelectMenu
            label="Sort icons"
            options={orders}
            value={order}
            onChange={setOrder}
            icon={ArrowDownUp}
          />
        </div>
        {filtered.length ? (
          <div className={list ? "icon-list" : "grainly-grid"}>
            {filtered.map(({ icon, title }) => (
              <IconBox key={title} icon={icon} title={title} list={list} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <SearchX size={32} />
            <h3>No icons found</h3>
            <button
              onClick={() => {
                setCategory(categories[0]);
                setQuery("");
                input.current?.focus();
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
