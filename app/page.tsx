"use client";

import { useState, useEffect, useRef, useCallback, useSyncExternalStore } from "react";
import { Bookmark, Search, SearchX, LayoutGrid, List, SlidersHorizontal, X } from "lucide-react";
import { usePreference } from "@/hooks/use-preference";
import IconPreview, { selectSnippet } from "@/components/icon-preview";
import { ICON_LIST } from "@/icons";
import { searchRank, getCategory, CATEGORIES } from "@/lib/icon-search";
import IconBox from "@/components/icon-box";
import Landscape from "@/components/landscape";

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

// Match the small-screen grid so dots line up with pixels after resizing.
const smallGrid = "(max-width: 460px)";
function watchGrid(update: () => void) {
  const media = window.matchMedia(smallGrid);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

export default function Page() {
  const gridSize = useSyncExternalStore(
    watchGrid,
    () => window.matchMedia(smallGrid).matches ? 36 : 40,
    () => 40,
  );
  const library = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [order, setOrder] = useState(orders[0]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [view, setView] = usePreference("grainly:view", "grid");
  const list = view === "list";
  const [savedOnly, setSavedOnly] = useState(false);
  const [bookmarks, setBookmarks] = usePreference("grainly:saved", "");
  const saved = new Set(bookmarks.split(",").filter(Boolean));
  const [cursor, setCursor] = useState("");
  const [selection, setSelection] = useState<string | null>(null);
  const filters = useRef<HTMLButtonElement>(null);
  const editor = useRef<HTMLElement>(null);

  const fromSearch = useRef(false);

  const openPreview = useCallback((name: string, selectCommand = false) => {
    fromSearch.current = document.activeElement === input.current;
    setSelection(name);
    requestAnimationFrame(() => {
      const preview = editor.current;
      if (!preview) return;
      preview.focus({ preventScroll: true });
      if (selectCommand) selectSnippet(preview.querySelector("details"), "command");
      else preview.scrollIntoView({ block: "nearest" });
    });
  }, []);

  const closePreview = useCallback(() => {
    const target = fromSearch.current
      ? input.current
      : library.current?.querySelector<HTMLButtonElement>(".icon-stage[aria-expanded=true]");
    target?.focus();
    setSelection(null);
  }, []);

  const toggleSaved = useCallback(
    (name: string) => {
      const names = new Set(bookmarks.split(",").filter(Boolean));
      if (names.has(name)) names.delete(name);
      else names.add(name);
      setBookmarks([...names].join(","));
      if (savedOnly && !names.has(name)) {
        if (name === selection) setSelection(null);
        const card =
          name === selection
            ? library.current?.querySelector(".icon-stage[aria-expanded=true]")?.parentElement
            : document.activeElement?.closest(".icon-card");
        const neighbor = card?.nextElementSibling?.matches(".icon-card")
          ? card.nextElementSibling
          : card?.previousElementSibling;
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
        document.activeElement !== input.current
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
  }, [category, query, order, list, savedOnly, filtersOpen]);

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
  const selected = filtered[position];
  const filterCount = Number(category !== categories[0]) + Number(order !== orders[0]);

  function move(direction: number) {
    const next = (position + direction + filtered.length) % filtered.length;
    if (filtered[next]) {
      setSelection(filtered[next].title);
      requestAnimationFrame(() => editor.current?.scrollIntoView({ block: "nearest" }));
    }
  }

  const active = filtered.some((item) => item.title === cursor) ? cursor : filtered[0]?.title;

  function navigate(event: React.KeyboardEvent<HTMLDivElement>) {
    if (editor.current?.contains(event.target as Node)) return;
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
    gallery.querySelectorAll<HTMLButtonElement>(".icon-stage")[targets[direction]]?.focus();
  }

  return (
    <main>
      <section className="wrap hero" aria-labelledby="title">
        <Landscape />
        <div className="introduction">
          <h1 id="title">
            Grainly <span>Icons</span>
          </h1>
          <p>Animated dot-matrix icons for React, built on Lucide.</p>
        </div>
      </section>
      <section
        ref={library}
        id="icons"
        className="wrap"
        aria-label="Icon library"
        onKeyDown={(event) => {
          if (event.key !== "Escape" || event.target === input.current) return;
          if (selected) closePreview();
          else if (filtersOpen) {
            setFiltersOpen(false);
            filters.current?.focus();
          }
        }}
      >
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
              autoComplete="off"
              onChange={(event) => {
                setQuery(event.target.value);
                setSelection(null);
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setQuery("");
                  setSelection(null);
                }
                if (event.key === "Enter" && filtered.length && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  openPreview(filtered[0].title);
                }
              }}
              placeholder={`Search ${savedOnly ? "saved" : icons.length} icons`}
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  setSelection(null);
                  input.current?.focus();
                }}
              >
                <X size={17} />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </div>
          <button
            className="tool-button"
            ref={filters}
            aria-label="Filters"
            aria-expanded={filtersOpen}
            aria-controls="filter-options"
            data-filtered={filterCount > 0}
            onClick={() => setFiltersOpen(!filtersOpen)}
          >
            <SlidersHorizontal size={16} />
            <span>Filters</span>
            {filterCount > 0 && <b>{filterCount}</b>}
          </button>
          <button
            className="tool-button"
            aria-label="Saved"
            aria-pressed={savedOnly}
            onClick={() => {
              setSavedOnly(!savedOnly);
              setSelection(null);
            }}
          >
            <Bookmark size={16} fill={savedOnly ? "currentColor" : "none"} />
            <span>Saved</span>
            {saved.size > 0 && <b>{saved.size}</b>}
          </button>
          <button
            className="tool-button switch-view"
            aria-label={list ? "Grid view" : "List view"}
            onClick={() => {
              setView(list ? "grid" : "list");
              setSelection(null);
            }}
          >
            {list ? <LayoutGrid size={17} /> : <List size={19} />}
          </button>
        </div>
        <div id="filter-options" hidden={!filtersOpen}>
          {[
            { label: "Category", options: categories, value: category, choose: setCategory },
            { label: "Sort by", options: orders, value: order, choose: setOrder },
          ].map(({ label, options, value, choose }) => (
            <div role="group" aria-label={label} key={label} className="choices">
              <span>{label}</span>
              <div>
                {options.map((option) => (
                  <button
                    key={option}
                    aria-pressed={value === option}
                    onClick={() => {
                      choose(option);
                      setSelection(null);
                    }}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        {!filtersOpen && filterCount > 0 && (
          <div className="active-filters">
            {category !== categories[0] && (
              <button
                aria-label={`Clear category ${category}`}
                onClick={() => {
                  setCategory(categories[0]);
                  setSelection(null);
                }}
              >
                {category} <X size={13} />
              </button>
            )}
            {order !== orders[0] && (
              <button
                aria-label="Reset sort order"
                onClick={() => {
                  setOrder(orders[0]);
                  setSelection(null);
                }}
              >
                {order} <X size={13} />
              </button>
            )}
          </div>
        )}
        <span className="sr-only" role="status">
          {filtered.length} {savedOnly && "saved "}icons
        </span>
        {filtered.length ? (
          <div className={list ? "icon-list" : "grainly-grid"} onKeyDown={navigate}>
            {filtered.map(({ icon, title }) => (
              <IconBox
                key={title}
                icon={icon}
                title={title}
                list={list}
                size={list ? 32 : gridSize}
                active={active === title}
                selected={title === selected?.title}
                onNavigate={setCursor}
                saved={saved.has(title)}
                onSave={toggleSaved}
                onPreview={openPreview}
                onClose={closePreview}
              />
            ))}
            {selected && (
              <IconPreview
                ref={editor}
                title={selected.title}
                icon={selected.icon}
                saved={saved.has(selected.title)}
                onSave={() => toggleSaved(selected.title)}
                onMove={filtered.length > 1 ? move : undefined}
                onClose={closePreview}
              />
            )}
          </div>
        ) : savedOnly && !saved.size ? (
          <div className="empty-state">
            <Bookmark size={28} />
            <h3>No saved icons yet</h3>
            <p>Select an icon and use the bookmark to save it here.</p>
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
                setSelection(null);
                setOrder(orders[0]);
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
