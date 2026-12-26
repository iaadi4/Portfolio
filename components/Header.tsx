"use client";

import { useEffect, useRef, useState } from "react";
import CommandMenu, { type Command } from "@/components/CommandMenu";
import ThemeToggle from "@/components/ThemeToggle";

const NAV = [
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "writing", label: "Writing" },
  { id: "stack", label: "Stack" },
  { id: "contact", label: "Contact" },
];

/**
 * The bar sits under the field at first and sticks to the top once you scroll
 * past it. It marks the section you are reading, and holds the menu.
 */
export default function Header({
  name,
  commands,
  email,
}: {
  name: string;
  commands: Command[];
  email: string;
}) {
  const sentinel = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    const pin = new IntersectionObserver(([entry]) => setStuck(!entry.isIntersecting));
    if (sentinel.current) pin.observe(sentinel.current);

    // A section is current while it crosses a line a third of the way down.
    const spy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-34% 0px -65% 0px" }
    );
    for (const { id } of NAV) {
      const section = document.getElementById(id);
      if (section) spy.observe(section);
    }
    const top = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setActive("");
    });
    const intro = document.getElementById("intro");
    if (intro) top.observe(intro);

    return () => {
      pin.disconnect();
      spy.disconnect();
      top.disconnect();
    };
  }, []);

  return (
    <>
      <div ref={sentinel} className="masthead-pin" />
      <header className="masthead" data-stuck={stuck || undefined}>
        <div className="frame flex h-13 items-center justify-between gap-4">
          <a href="#top" className="masthead-name">
            {name}
          </a>
          <div className="-mr-2 flex min-w-0 items-center">
            <nav aria-label="Sections" className="masthead-nav">
              <ul className="flex">
                {NAV.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="nav-link"
                      aria-current={active === item.id ? "true" : undefined}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <span
              className="js-only mr-2.5 ml-1.5 h-4 w-px shrink-0 bg-line max-sm:hidden"
              aria-hidden="true"
            />
            <CommandMenu commands={commands} email={email} />
            <ThemeToggle />
          </div>
        </div>
      </header>
    </>
  );
}
