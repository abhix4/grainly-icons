"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Dialog } from "radix-ui";
import { usePreference } from "@/hooks/use-preference";
import IconPreview from "@/components/icon-preview";
import Link from "next/link";
import {
  ArrowRight,
  ArrowDownUp,
  Bookmark,
  Search,
  SearchX,
  LayoutGrid,
  List,
  Layers,
  X,
} from "lucide-react";
import { ICON_LIST } from "@/icons";
import { searchRank, getCategory, CATEGORIES } from "@/lib/icon-search";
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
  const [view, setView] = usePreference("grainly:view", "grid");
  const list = view === "list";
  const [savedOnly, setSavedOnly] = useState(false);
  const [bookmarks, setBookmarks] = usePreference("grainly:saved", "");
  const saved = new Set(bookmarks.split(",").filter(Boolean));
  const [selection, setSelection] = useState<string | null>(null);
  const selected = icons.find(({ title }) => title === selection);
  const trigger = useRef<HTMLElement | null>(null);

  const openPreview = useCallback((name: string) => {
    trigger.current = document.activeElement as HTMLElement;
    setSelection(name);
  }, []);
  const toggleSaved = useCallback(
    (name: string) => {
      const names = new Set(bookmarks.split(",").filter(Boolean));
      if (names.has(name)) names.delete(name);
      else names.add(name);
      setBookmarks([...names].join(","));
    },
    [bookmarks, setBookmarks],
  );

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
  }, [category, query, order, list, savedOnly]);

  const matching = icons
    .filter(({ title }) => category === categories[0] || getCategory(title) === category)
    .map((item) => ({ ...item, rank: searchRank(item.title, query) }))
    .filter(({ rank }) => Number.isFinite(rank))
    .sort((a, b) => a.rank - b.rank);
  const savedMatches = matching.filter(({ title }) => saved.has(title));
  const filtered = savedOnly ? savedMatches : matching;
  if (order !== orders[0]) {
    filtered.sort((a, b) => a.title.localeCompare(b.title));
    if (order === orders[2]) filtered.reverse();
  }

  const position = filtered.findIndex((item) => item.title === selection);
  function move(direction: number) {
    const next = (position + direction + filtered.length) % filtered.length;
    if (filtered[next]) setSelection(filtered[next].title);
  }

  return (
    <main className="wrap">
      <section className="hero" aria-labelledby="title">
        <div>
          <h1 id="title">
            Grainly <span>Icons</span>
          </h1>
          <p>
            {icons.length} animated dot-matrix icons for React.
            <br />
            Built on Lucide. Install with shadcn.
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
                if (event.key === "Enter" && filtered.length && !event.nativeEvent.isComposing) {
                  // Keep this Enter key from activating the newly focused close button.
                  event.preventDefault();
                  openPreview(filtered[0].title);
                }
              }}
              placeholder="Search icons or keywords"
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
            <button aria-label="Grid view" aria-pressed={!list} onClick={() => setView("grid")}>
              <LayoutGrid size={18} />
            </button>
            <button aria-label="List view" aria-pressed={list} onClick={() => setView("list")}>
              <List size={19} />
            </button>
          </div>
        </div>
        <div className="library-heading">
          <div role="group" className="collections" aria-label="Icon collection">
            <button aria-pressed={!savedOnly} onClick={() => setSavedOnly(false)}>
              All icons <span>{matching.length}</span>
            </button>
            <button aria-pressed={savedOnly} onClick={() => setSavedOnly(true)}>
              <Bookmark size={15} /> Saved{" "}
              {savedMatches.length > 0 && <span>{savedMatches.length}</span>}
            </button>
          </div>
          <span className="sr-only" role="status">
            {filtered.length} {savedOnly && "saved "}icons
          </span>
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
              <IconBox
                key={title}
                icon={icon}
                title={title}
                list={list}
                saved={saved.has(title)}
                onSave={toggleSaved}
                onPreview={openPreview}
              />
            ))}
          </div>
        ) : savedOnly && !saved.size ? (
          <div className="empty-state">
            <Bookmark size={28} />
            <h3>No saved icons yet</h3>
            <p>Use the bookmark on an icon to keep it here on this device.</p>
            <button onClick={() => setSavedOnly(false)}>Browse all icons</button>
          </div>
        ) : (
          <div className="empty-state">
            <SearchX size={32} />
            <h3>No {savedOnly ? "saved " : ""}icons found</h3>
            <p>
              {savedOnly
                ? "Try searching all icons or change your filters."
                : "Try another name or a keyword like home or chat."}
            </p>
            <button
              onClick={() => {
                setSavedOnly(false);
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
      {selected && (
        <Dialog.Root
          open
          onOpenChange={(open) => {
            if (!open) setSelection(null);
          }}
        >
          <IconPreview
            title={selected.title}
            icon={selected.icon}
            saved={saved.has(selected.title)}
            onSave={() => toggleSaved(selected.title)}
            onMove={position >= 0 && filtered.length > 1 ? move : undefined}
            onClose={() => (trigger.current?.isConnected ? trigger.current : input.current)?.focus()}
          />
        </Dialog.Root>
      )}
    </main>
  );
}
