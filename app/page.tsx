"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Dialog } from "radix-ui";
import { usePreference } from "@/hooks/use-preference";
import IconPreview from "@/components/icon-preview";

import {
  ArrowDownUp,
  Bookmark,
  Search,
  SearchX,
  LayoutGrid,
  List,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { ICON_LIST } from "@/icons";
import { searchRank, getCategory, CATEGORIES } from "@/lib/icon-search";
import IconBox from "@/components/icon-box";
import Landscape from "@/components/landscape";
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
  const [cursor, setCursor] = useState("");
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
      if (savedOnly && !names.has(name) && !selection) {
        const card = document.activeElement?.closest(".icon-card");
        const neighbor = card?.nextElementSibling ?? card?.previousElementSibling;
        requestAnimationFrame(() => {
          (
            neighbor?.querySelector<HTMLElement>(".icon-stage") ??
            library.current?.querySelector<HTMLElement>(".empty-state button")
          )?.focus();
        });
      }
    },
    [bookmarks, setBookmarks, savedOnly, selection],
  );

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        ((event.key === "/" && !event.ctrlKey && !event.metaKey) ||
          (event.key.toLowerCase() === "k" && (event.ctrlKey || event.metaKey))) &&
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

  useEffect(() => {
    const section = library.current;
    const hero = section?.previousElementSibling;
    if (!section || !hero) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        section.toggleAttribute("data-pinned", !entry.isIntersecting);
      },
      { rootMargin: "-41px 0px 0px" },
    );
    observer.observe(hero);
    return () => observer.disconnect();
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

  const active = filtered.some((item) => item.title === cursor) ? cursor : filtered[0]?.title;

  function navigate(event: React.KeyboardEvent<HTMLDivElement>) {
    const direction = event.key;
    if (
      !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(direction) ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey
    )
      return;
    const gallery = event.currentTarget;
    const columns = list ? 1 : getComputedStyle(gallery).gridTemplateColumns.split(" ").length;
    const current = filtered.findIndex((item) => item.title === active);
    const targets: Record<string, number> = {
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      ArrowUp: current - columns,
      ArrowDown: current + columns,
      Home: 0,
      End: filtered.length - 1,
    };
    event.preventDefault();
    gallery.children[targets[direction]]?.querySelector<HTMLButtonElement>(".icon-stage")?.focus();
  }

  return (
    <main>
      <section className="hero" aria-labelledby="title">
        <Landscape />
        <div className="wrap introduction">
          <h1 id="title">
            Grainly <em>Icons</em>
          </h1>
          <p>{icons.length} animated dot-matrix icons for React, built on Lucide.</p>
        </div>
      </section>
      <section ref={library} id="icons" className="wrap" aria-label="Icon library">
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
              aria-keyshortcuts="/ Control+k Meta+k"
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
            <div className="filters">
              <SelectMenu
                label="Category"
                options={categories}
                value={category}
                onChange={setCategory}
                icon={SlidersHorizontal}
              />
              <SelectMenu
                label="Sort icons"
                options={orders}
                value={order}
                onChange={setOrder}
                icon={ArrowDownUp}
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
          </div>
        </div>
        {(category !== categories[0] || order !== orders[0]) && (
          <div className="active-filters">
            {category !== categories[0] && (
              <button
                aria-label={`Clear category ${category}`}
                onClick={() => setCategory(categories[0])}
              >
                {category}
                <X size={13} />
              </button>
            )}
            {order !== orders[0] && (
              <button aria-label="Reset sort order" onClick={() => setOrder(orders[0])}>
                {order}
                <X size={13} />
              </button>
            )}
          </div>
        )}
        {filtered.length ? (
          <div className={list ? "icon-list" : "grainly-grid"} onKeyDown={navigate}>
            {filtered.map(({ icon, title }) => (
              <IconBox
                key={title}
                icon={icon}
                title={title}
                list={list}
                active={active === title}
                onNavigate={setCursor}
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
            onClose={() =>
              (trigger.current?.isConnected
                ? trigger.current
                : (library.current?.querySelector<HTMLElement>(
                    ".icon-stage[tabindex='0'], .empty-state button",
                  ) ?? input.current)
              )?.focus()
            }
          />
        </Dialog.Root>
      )}
    </main>
  );
}
