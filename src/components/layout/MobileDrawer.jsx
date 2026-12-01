import { useEffect, useState } from "react";
import { X, ChevronDown, ChevronRight } from "lucide-react";
import { NavLink } from "react-router-dom";
import CurrencyDropdown from "./CurrencyDropdown";
import { useLangPath } from "../../hooks/useLangPath";

/**
 * MobileDrawer — slide-in side nav for screens < lg.
 *
 * Renders the 3-level category tree from the API:
 *   Level 1 (root)  → main row with optional expand arrow
 *   Level 2 (child) → indented accordion under root
 *   Level 3 (grand) → further-indented links under level-2
 *
 * Props
 *   open         {boolean}
 *   onClose      {() => void}
 *   categories   {object[]}  — from useCategories({ activeOnly: true })
 *   catsLoading  {boolean}
 */
export default function MobileDrawer({ open, onClose, categories = [], catsLoading }) {
  const lp = useLangPath();
  // Track which level-1 & level-2 items are expanded
  const [openL1, setOpenL1] = useState(null); // root category id
  const [openL2, setOpenL2] = useState(null); // sub-category id

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    function handleKey(e) { if (e.key === "Escape") onClose(); }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  // Prevent body scroll
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  function toggleL1(id) {
    setOpenL1((prev) => (prev === id ? null : id));
    setOpenL2(null); // collapse any open L2 when switching L1
  }

  function toggleL2(id) {
    setOpenL2((prev) => (prev === id ? null : id));
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden="true"
        onClick={onClose}
      />

      {/* Drawer panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className={`fixed top-0 left-0 z-50 h-full w-72 bg-white shadow-xl flex flex-col
          transform transition-transform duration-300 ease-in-out
          ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <span className="font-serif text-xl text-brand-dark font-semibold">Menu</span>
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="p-1 rounded hover:bg-gray-100 transition-colors text-gray-500"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {/* Nav links */}
        <nav aria-label="Mobile navigation" className="flex-1 overflow-y-auto">
          {catsLoading ? (
            /* Loading skeleton */
            <div className="px-5 py-6 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-10 bg-gray-100 rounded animate-pulse" />
              ))}
            </div>
          ) : (
            <ul className="py-2">
              {categories.map((cat) => {
                const hasL2       = cat.children?.length > 0;
                const isL1Open    = openL1 === cat.id;

                return (
                  <li key={cat.id}>
                    {/* ── Level 1 row ──────────────────── */}
                    <div className="flex items-center">
                      <NavLink
                        to={lp(`/collections/${cat.slug}`)}
                        onClick={onClose}
                        className={({ isActive }) =>
                          `flex-1 py-3 pl-5 pr-2 text-sm font-medium uppercase tracking-wide transition-colors ${
                            isActive
                              ? "text-brand"
                              : "text-gray-700 hover:text-brand"
                          }`
                        }
                      >
                        {cat.name}
                      </NavLink>

                      {hasL2 && (
                        <button
                          type="button"
                          onClick={() => toggleL1(cat.id)}
                          aria-expanded={isL1Open}
                          aria-label={`${isL1Open ? "Collapse" : "Expand"} ${cat.name}`}
                          className="p-3 text-gray-400 hover:text-brand transition-colors"
                        >
                          <ChevronDown
                            size={16}
                            className={`transition-transform duration-200 ${isL1Open ? "rotate-180" : ""}`}
                          />
                        </button>
                      )}
                    </div>

                    {/* ── Level 2 accordion ─────────────── */}
                    {hasL2 && isL1Open && (
                      <ul className="bg-gray-50 border-t border-b border-gray-100">
                        {cat.children.map((sub) => {
                          const hasL3    = sub.children?.length > 0;
                          const isL2Open = openL2 === sub.id;

                          return (
                            <li key={sub.id}>
                              {/* Level 2 row */}
                              <div className="flex items-center">
                                <NavLink
                                  to={lp(`/collections/${sub.slug}`)}
                                  onClick={onClose}
                                  className={({ isActive }) =>
                                    `flex-1 py-2.5 pl-9 pr-2 text-sm transition-colors ${
                                      isActive
                                        ? "text-brand font-medium"
                                        : "text-gray-600 hover:text-brand"
                                    }`
                                  }
                                >
                                  {sub.name}
                                </NavLink>

                                {hasL3 && (
                                  <button
                                    type="button"
                                    onClick={() => toggleL2(sub.id)}
                                    aria-expanded={isL2Open}
                                    aria-label={`${isL2Open ? "Collapse" : "Expand"} ${sub.name}`}
                                    className="p-3 text-gray-400 hover:text-brand transition-colors"
                                  >
                                    <ChevronRight
                                      size={14}
                                      className={`transition-transform duration-200 ${isL2Open ? "rotate-90" : ""}`}
                                    />
                                  </button>
                                )}
                              </div>

                              {/* ── Level 3 links ──────────── */}
                              {hasL3 && isL2Open && (
                                <ul className="bg-white border-t border-gray-100">
                                  {sub.children.map((leaf) => (
                                    <li key={leaf.id}>
                                      <NavLink
                                        to={lp(`/collections/${leaf.slug}`)}
                                        onClick={onClose}
                                        className={({ isActive }) =>
                                          `block py-2 pl-14 pr-4 text-[13px] transition-colors ${
                                            isActive
                                              ? "text-brand font-medium"
                                              : "text-gray-500 hover:text-brand"
                                          }`
                                        }
                                      >
                                        {leaf.name}
                                      </NavLink>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </nav>

        {/* Footer: currency selector */}
        <div className="px-5 py-4 border-t border-gray-100">
          <p className="text-xs text-gray-400 uppercase tracking-wider mb-2">Currency</p>
          <CurrencyDropdown />
        </div>
      </div>
    </>
  );
}
