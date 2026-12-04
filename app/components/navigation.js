
"use client";

import { useState } from "react";
import Link from "next/link";

const navigation_links = [
  { href: "/", label: "Home" },
  { href: "/users", label: "Users" },
  { href: "/projects", label: "Projects" },
  { href: "/nasa-api", label: "NASA API" },
  { href: "/about", label: "About" },
  { href: "/checklist-items", label: "Checklist" },
  { href: "/comments", label: "Comments" },
  { href: "/milestones", label: "Milestones" },
  { href: "/tags", label: "Tags" },
  { href: "/tasks", label: "Tasks" },
];

export default function Navigation() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="relative" aria-label="Primary">

      {/* Hamburger button - mobile only */}
      <button
        type="button"
        onClick={() => setMenuOpen(!menuOpen)}
        className="flex flex-col gap-1.5 rounded-lg p-3 hover:bg-slate-100 md:hidden"
        aria-label="Toggle navigation menu"
        aria-expanded={menuOpen}
      >
        <span className="h-0.5 w-6 bg-slate-800"></span>
        <span className="h-0.5 w-6 bg-slate-800"></span>
        <span className="h-0.5 w-6 bg-slate-800"></span>
      </button>

      {/* Desktop navigation */}
      <div className="hidden flex-wrap items-center gap-1 md:flex">
        {navigation_links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-950"
          >
            {link.label}
          </Link>
        ))}
      </div>

      {/* Mobile navigation */}
      {menuOpen && (
        <div className="absolute right-0 top-full z-50 mt-2 flex w-56 flex-col rounded-xl border border-slate-200 bg-white p-2 shadow-xl md:hidden">
          {navigation_links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
