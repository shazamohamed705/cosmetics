import { Link, useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { useLangPath } from "../../hooks/useLangPath";

/**
 * NavDropdown — desktop hover mega-menu supporting 3-level category trees.
 *
 * Level 1 (root):  shown as the trigger link in the navbar
 * Level 2 (child): shown as column headers inside the dropdown
 * Level 3 (grand): shown as links under each level-2 header
 *
 * If a level-2 category has no children it is rendered as a plain link.
 *
 * Props
 *   category  — API category object { id, slug, name, children[] }
 */
export default function NavDropdown({ category }) {
  const location = useLocation();
  const lp = useLangPath();
  const isActive = location.pathname.includes(`/collections/${category.slug}`);

  const hasChildren = category.children?.length > 0;

  return (
    <li className="relative group list-none">
      {/* ── Trigger link ─────────────────────────────── */}
      <Link
        to={lp(`/collections/${category.slug}`)}
        className={`
          relative flex items-center gap-0.5
          text-[11px] xl:text-[12px] font-medium uppercase tracking-tight
          whitespace-nowrap transition-colors duration-200 pb-0.5
          after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:bg-brand
          after:transition-all after:duration-200
          ${isActive
            ? "text-brand after:w-full"
            : "text-gray-800 hover:text-brand after:w-0 group-hover:after:w-full"}
        `}
      >
        {category.name}
        {hasChildren && (
          <ChevronDown
            size={13}
            aria-hidden="true"
            className="mt-px shrink-0 transition-transform duration-200 group-hover:rotate-180"
          />
        )}
      </Link>

      {/* ── Dropdown panel (only when children exist) ── */}
      {hasChildren && (
        <div
          className="
            absolute top-full left-1/2 -translate-x-1/2 pt-3 z-50
            opacity-0 pointer-events-none translate-y-1
            group-hover:opacity-100 group-hover:pointer-events-auto group-hover:translate-y-0
            transition-all duration-200 ease-out
          "
        >
          {/* Arrow tip */}
          <div className="absolute top-[6px] left-1/2 -translate-x-1/2 w-3 h-3
            bg-white rotate-45 border-l border-t border-gray-100 shadow-sm" />

          <div
            className="
              relative bg-white border border-gray-100 rounded-xl shadow-lg
              py-4 px-2 overflow-hidden
            "
            style={{ minWidth: "180px" }}
          >
            {/* If level-2 items themselves have children → mega layout */}
            {category.children.some((c) => c.children?.length > 0) ? (
              <div className="flex gap-6 px-3">
                {category.children.map((sub) => (
                  <div key={sub.id} className="min-w-[130px]">
                    {/* Level-2 header */}
                    <Link
                      to={lp(`/collections/${sub.slug}`)}
                      className="block mb-2 text-[11px] font-semibold uppercase tracking-widest
                        text-gray-400 hover:text-brand transition-colors"
                    >
                      {sub.name}
                    </Link>
                    {/* Level-3 links */}
                    {sub.children?.length > 0 ? (
                      <ul className="space-y-0.5">
                        {sub.children.map((leaf) => (
                          <li key={leaf.id}>
                            <Link
                              to={lp(`/collections/${leaf.slug}`)}
                              className="block px-0 py-1.5 text-[13px] text-gray-700
                                hover:text-brand transition-colors whitespace-nowrap"
                            >
                              {leaf.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      /* Level-2 has no children → treat as leaf link */
                      <Link
                        to={lp(`/collections/${sub.slug}`)}
                        className="block py-1.5 text-[13px] text-gray-700
                          hover:text-brand transition-colors whitespace-nowrap"
                      >
                        Shop All
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              /* Simple list — level-2 has no level-3 children */
              <ul className="min-w-[180px]">
                {category.children.map((sub) => (
                  <li key={sub.id}>
                    <Link
                      to={lp(`/collections/${sub.slug}`)}
                      className="block px-5 py-2.5 text-[13px] text-gray-700
                        hover:text-brand hover:bg-brand-50
                        transition-colors duration-150 whitespace-nowrap"
                    >
                      {sub.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </li>
  );
}
