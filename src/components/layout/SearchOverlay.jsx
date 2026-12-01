import { useEffect, useRef, useState } from "react";
import { X, Search } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { getAdaptedProducts } from "../../services/products";
import { useLang } from "../../context/LanguageContext";
import { useLangPath } from "../../hooks/useLangPath";

export default function SearchOverlay({ open, onClose }) {
  const inputRef   = useRef(null);
  const navigate   = useNavigate();
  const { lang }   = useLang();
  const lp         = useLangPath();
  const [query,    setQuery]    = useState("");
  const [results,  setResults]  = useState([]);
  const [loading,  setLoading]  = useState(false);
  const debounceRef = useRef(null);

  // Focus + Escape
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const handleKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  // Reset on close
  useEffect(() => {
    if (!open) { setQuery(""); setResults([]); }
  }, [open]);

  // Prevent body scroll
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  // Debounced search
  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const { items } = await getAdaptedProducts({ search: query.trim(), per_page: 6 });
        setResults(items);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 350);
    return () => clearTimeout(debounceRef.current);
  }, [query]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!query.trim()) return;
    onClose();
    navigate(lp(`/collections?search=${encodeURIComponent(query.trim())}`));
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-24 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Input */}
        <form onSubmit={handleSubmit} className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
          <Search size={18} className="text-[#C08666] shrink-0" />
          <input
            id="search-input"
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products…"
            className="flex-1 text-base text-gray-800 placeholder-gray-400 outline-none bg-transparent"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} className="text-gray-400 hover:text-gray-600">
              <X size={16} />
            </button>
          )}
          <button
            type="submit"
            className="px-4 py-1.5 bg-[#C08666] text-white text-sm rounded-lg hover:bg-[#9a6340] transition"
          >
            Search
          </button>
        </form>

        {/* Results */}
        {loading && (
          <div className="px-5 py-6 space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex gap-3 animate-pulse">
                <div className="w-12 h-12 bg-gray-100 rounded-lg shrink-0" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-3 bg-gray-200 rounded w-3/4" />
                  <div className="h-2.5 bg-gray-100 rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && query && results.length === 0 && (
          <p className="px-5 py-6 text-sm text-gray-400 text-center">
            No products found for "<span className="font-medium text-gray-600">{query}</span>"
          </p>
        )}

        {!loading && results.length > 0 && (
          <ul className="divide-y divide-gray-50 max-h-80 overflow-y-auto">
            {results.map((p) => (
              <li key={p.id}>
                <Link
                  to={lp(`/products/${p.handle}`)}
                  onClick={onClose}
                  className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition"
                >
                  <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden shrink-0 border border-gray-100">
                    {p.image
                      ? <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">No img</div>
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{p.name}</p>
                    {p.brand && <p className="text-xs text-gray-400 truncate">{p.brand}</p>}
                  </div>
                  <span className="text-sm font-semibold text-[#C08666] shrink-0">
                    {p.price > 0 ? `SAR ${p.price.toFixed(2)}` : ""}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {/* Footer hint */}
        {!query && (
          <p className="px-5 py-4 text-xs text-gray-400 text-center">
            Start typing to search products — press <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-gray-500 font-mono">Enter</kbd> for full results
          </p>
        )}
      </div>
    </div>
  );
}
