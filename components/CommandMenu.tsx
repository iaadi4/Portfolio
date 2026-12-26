"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { MenuIcon, SearchIcon } from "@/components/icons";
import { switchTheme } from "@/lib/theme";

export type Command = {
  group: string;
  label: string;
  /** Small print on the right. */
  hint?: string;
  /** Other words that should find it. */
  words?: string;
  /** A place to go. Without one, `does` says what happens. */
  href?: string;
  does?: "copy" | "theme";
};

const never = () => () => {};
const onMac = () => /Mac|iPhone|iPad/.test(navigator.platform);

/** Every word typed has to appear somewhere in the command. */
function find(commands: Command[], query: string): Command[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return commands;
  return commands.filter((command) => {
    const text =
      `${command.label} ${command.group} ${command.hint ?? ""} ${command.words ?? ""}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

/**
 * Everything on the page, one keystroke away: ⌘K, Ctrl K or / opens it. On a
 * phone, where the section links don't fit in the bar, it is the menu.
 */
export default function CommandMenu({ commands, email }: { commands: Command[]; email: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");
  const id = useId();
  const mac = useSyncExternalStore(never, onMac, () => false);

  const found = useMemo(() => find(commands, query), [commands, query]);
  const groups = useMemo(() => {
    const out: { name: string; items: { command: Command; i: number }[] }[] = [];
    found.forEach((command, i) => {
      const last = out[out.length - 1];
      if (last?.name === command.group) last.items.push({ command, i });
      else out.push({ name: command.group, items: [{ command, i }] });
    });
    return out;
  }, [found]);

  const open = useCallback(() => {
    const el = dialog.current;
    if (!el || el.open) return;
    setQuery("");
    setAt(0);
    setCopy("idle");
    el.showModal();
    // On a touch screen, leave the keyboard down until someone taps the box.
    if (matchMedia("(pointer: coarse)").matches) el.focus();
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const el = dialog.current;
      if (!el) return;
      const target = event.target;
      const typing =
        target instanceof HTMLElement &&
        (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      const chord =
        event.key.toLowerCase() === "k" &&
        (event.metaKey || event.ctrlKey) &&
        !event.altKey &&
        !event.shiftKey;
      const slash =
        event.key === "/" && !typing && !event.metaKey && !event.ctrlKey && !event.altKey;
      if (!chord && !slash) return;
      event.preventDefault();
      if (!el.open) open();
      else if (chord) el.close();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Keep the chosen row in view while the arrow keys move through the list.
  useEffect(() => {
    list.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [at, found]);

  function run(command: Command) {
    const el = dialog.current;
    if (command.does === "theme") {
      el?.close();
      switchTheme();
    } else if (command.does === "copy") {
      navigator.clipboard.writeText(email).then(
        () => {
          setCopy("copied");
          window.setTimeout(() => el?.close(), 650);
        },
        () => setCopy("failed")
      );
    } else {
      // A link: the browser follows it. Going to the place the address bar
      // already names fires nothing, so say that it happened.
      el?.close();
      if (command.href?.startsWith("#") && command.href === location.hash) {
        window.dispatchEvent(new HashChangeEvent("hashchange"));
      }
    }
  }

  function onKeyDown(event: React.KeyboardEvent) {
    const last = found.length - 1;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setAt(at >= last ? 0 : at + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setAt(at <= 0 ? last : at - 1);
    } else if (event.key === "Enter" && !(event.target instanceof HTMLButtonElement)) {
      event.preventDefault();
      list.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.click();
    }
  }

  const hintFor = (command: Command) =>
    command.does !== "copy" || copy === "idle"
      ? command.hint
      : copy === "copied"
        ? "Copied"
        : "Couldn’t copy";

  return (
    <>
      <button
        type="button"
        className="menu-button js-only"
        onClick={open}
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Control+K"
      >
        <MenuIcon size={18} className="menu-button-bars" />
        <SearchIcon size={13} className="menu-button-glass" />
        <span className="sr-only">Menu </span>
        <kbd className="menu-button-key">{mac ? "⌘K" : "Ctrl K"}</kbd>
      </button>

      <dialog
        ref={dialog}
        className="menu"
        aria-label="Menu"
        tabIndex={-1}
        onKeyDown={onKeyDown}
        onClick={(event) => {
          // The dialog itself is only hit by clicks on the backdrop.
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="menu-top">
          <SearchIcon size={16} className="shrink-0" />
          <input
            className="menu-input"
            type="text"
            role="combobox"
            aria-expanded={found.length > 0}
            aria-controls={`${id}-list`}
            aria-activedescendant={found[at] ? `${id}-${at}` : undefined}
            aria-autocomplete="list"
            aria-label="Search this site"
            placeholder="Find a section, a project, a link"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="go"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setAt(0);
            }}
          />
          <button type="button" className="key menu-close" onClick={() => dialog.current?.close()}>
            <span className="max-sm:hidden" aria-hidden="true">
              Esc
            </span>
            <span className="sm:sr-only">Close</span>
          </button>
        </div>

        {found.length === 0 ? (
          <p className="menu-empty">
            Nothing here matches “{query.trim()}”. Try a section, a project, or “email”.
          </p>
        ) : (
          <div
            ref={list}
            id={`${id}-list`}
            role="listbox"
            aria-label="Results"
            tabIndex={-1}
            className="menu-list"
          >
            {groups.map((group, g) => (
              <div key={group.name} role="group" aria-labelledby={`${id}-group-${g}`}>
                <div id={`${id}-group-${g}`} className="menu-group">
                  {group.name}
                </div>
                {group.items.map(({ command, i }) => {
                  const hint = hintFor(command);
                  const row = {
                    id: `${id}-${i}`,
                    role: "option",
                    "aria-selected": i === at,
                    className: "menu-item",
                    onPointerMove: () => setAt(i),
                    onClick: () => run(command),
                  };
                  const inside = (
                    <>
                      <span className="menu-bit" aria-hidden="true" />
                      <span className="menu-label">{command.label}</span>
                      {hint && <span className="menu-hint">{hint}</span>}
                    </>
                  );
                  return command.href ? (
                    <a key={command.label} href={command.href} tabIndex={-1} {...row}>
                      {inside}
                    </a>
                  ) : (
                    <div key={command.label} {...row}>
                      {inside}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        <div className="menu-foot" aria-hidden="true">
          <span>
            <kbd className="key">↑</kbd>
            <kbd className="key">↓</kbd>
            Move
          </span>
          <span>
            <kbd className="key">↵</kbd>
            Open
          </span>
        </div>

        <p className="sr-only" role="status">
          {copy === "copied" && "Address copied"}
          {copy === "failed" && `Couldn’t copy. The address is ${email}`}
          {copy === "idle" &&
            query.trim() !== "" &&
            `${found.length} ${found.length === 1 ? "result" : "results"}`}
        </p>
      </dialog>
    </>
  );
}
