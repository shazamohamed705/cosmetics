import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { Menu, Search, User, ShoppingBag, LogOut, LayoutDashboard, ChevronDown, Package } from "lucide-react";
import Logo            from "./Logo";
import MobileDrawer    from "./MobileDrawer";
import SearchOverlay   from "./SearchOverlay";
import AuthModal       from "./AuthModal";
import CartDrawer      from "./CartDrawer";
import NavDropdown     from "./NavDropdown";
import { useCart }         from "../../context/CartContext";
import { useFlyingCart }   from "../../context/FlyingCartContext";
import { useCategories }   from "../../hooks/useCategories";
import { useRootCategories } from "../../hooks/useRootCategories";
import { useAuth }         from "../../context/AuthContext";
import { useLang }         from "../../context/LanguageContext";
import { useLangPath }     from "../../hooks/useLangPath";

/**
 * Navbar — sticky main header.
 * Desktop : logo | dynamic API nav links | currency + icons
 * Mobile  : hamburger | logo | icons
 *
 * Categories come from GET /catalog/categories.
 * Each root category becomes a nav item; if it has children a hover
 * dropdown (NavDropdown) is rendered automatically.
 */
export default function Navbar() {
  const [scrolled,     setScrolled]     = useState(false);
  const [drawerOpen,   setDrawerOpen]   = useState(false);
  const [searchOpen,   setSearchOpen]   = useState(false);
  const [cartOpen,     setCartOpen]     = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { itemCount }                   = useCart();
  const { cartIconRef }                 = useFlyingCart();
  const { user, isLoggedIn, logout, showLogin, setShowLogin } = useAuth();
  const { lang, setLang }               = useLang();
  const lp                              = useLangPath();
  const hamburgerRef                    = useRef(null);
  const userMenuRef                     = useRef(null);
  const location                        = useLocation();
  const navigate                        = useNavigate();

  // Sync local authOpen with context-driven showLogin (triggered on 401)
  const authOpen    = showLogin;
  const setAuthOpen = setShowLogin;

  // ── API categories ──────────────────────────────────────────────────────
  const { categories, loading: catsLoading } = useRootCategories();

  // ── Sticky shadow ───────────────────────────────────────────────────────
  useEffect(() => {
    function onScroll() { setScrolled(window.scrollY > 8); }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // ── Close user menu on outside click ───────────────────────────────────
  useEffect(() => {
    if (!userMenuOpen) return;
    function onClick(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [userMenuOpen]);

  // ── Close user menu on route change ────────────────────────────────────
  useEffect(() => { setUserMenuOpen(false); }, [location.pathname]);

  function handleDrawerClose() {
    setDrawerOpen(false);
    hamburgerRef.current?.focus();
  }

  function handleLogout() {
    logout();
    setUserMenuOpen(false);
    navigate(lp("/"));
  }

  return (
    <>
      <header
        style={{ backgroundColor: "#faf7f5" }}
        className={`fixed top-10 left-0 right-0 w-full z-40 transition-shadow duration-300 ${
          scrolled ? "shadow-md" : "shadow-sm"
        }`}
      >
        <nav
          aria-label="Main navigation"
          className={`max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 h-16 min-h-[64px] flex items-center gap-1 ${lang === "ar" ? "font-arabic" : ""}`}
        >
          {/* ── Mobile: hamburger ─────────────────────── */}
          <button
            ref={hamburgerRef}
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            aria-controls="mobile-drawer"
            onClick={() => setDrawerOpen(true)}
            className="lg:hidden p-2 -ml-1 rounded hover:bg-black/10 transition-colors text-gray-700"
          >
            <Menu size={22} aria-hidden="true" />
          </button>

          {/* ── Logo — always first ───────────────────── */}
          <div className="shrink-0">
            <Logo />
          </div>

          {/* ── Desktop: nav links (fill remaining space) */}
          <ul className="hidden lg:flex flex-1 items-center justify-start gap-3 xl:gap-4 list-none m-0 p-0 ps-4">
            {catsLoading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <li key={i}>
                    <div className="h-3 w-16 bg-gray-200 rounded animate-pulse" />
                  </li>
                ))
              : categories.slice(0, 6).map((cat) => (
                  <li key={cat.id}>
                    <NavLink
                      to={lp(`/collections/${cat.slug}`)}
                      className={({ isActive }) =>
                        `relative font-medium whitespace-nowrap
                         transition-colors duration-200 pb-0.5
                         after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:bg-brand
                         after:transition-all after:duration-200
                         ${lang === "ar"
                           ? "text-[13px] xl:text-[14px] tracking-normal font-arabic"
                           : "text-[11px] xl:text-[12px] uppercase tracking-tight"
                         }
                         ${isActive
                           ? "text-brand after:w-full"
                           : "text-gray-800 hover:text-brand after:w-0 hover:after:w-full"
                         }`
                      }
                    >
                      {cat.name}
                    </NavLink>
                  </li>
                ))
            }
          </ul>

          {/* ── Right actions ─────────────────────────── */}
          <div className="flex items-center gap-1 ml-auto shrink-0">
            {/* Language switcher */}
            <button
              type="button"
              onClick={() => setLang(lang === "ar" ? "en" : "ar")}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-gray-300 hover:border-brand hover:bg-brand-50 transition-colors"
              aria-label="Switch language"
              title={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}
            >
              <span className="text-lg leading-none">{lang === "ar" ? "🇬🇧" : "🇸🇦"}</span>
              <span className="text-xs font-semibold text-gray-700">{lang === "ar" ? "EN" : "عربي"}</span>
            </button>

            {/* Search */}
            <button
              type="button"
              aria-label="Open search"
              onClick={() => setSearchOpen(true)}
              className="p-2 rounded hover:bg-black/10 transition-colors text-gray-700 hover:text-brand"
            >
              <Search size={20} aria-hidden="true" />
            </button>

            {/* Account / Avatar */}
            {isLoggedIn ? (
              <div ref={userMenuRef} className="relative">
                <button
                  type="button"
                  aria-label="Account menu"
                  aria-expanded={userMenuOpen}
                  onClick={() => setUserMenuOpen((v) => !v)}
                  className="flex items-center gap-1.5 p-1 rounded-full hover:ring-2 hover:ring-brand transition-all"
                >
                  {user?.image ? (
                    <img
                      src={user.image}
                      alt={user.first_name ?? "Profile"}
                      className="w-8 h-8 rounded-full object-cover ring-1 ring-gray-200"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-brand flex items-center justify-center text-white text-xs font-bold">
                      {user?.first_name?.[0] ?? "U"}
                    </div>
                  )}
                  <ChevronDown
                    size={13}
                    className={`text-gray-500 transition-transform duration-200 ${userMenuOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {/* Dropdown */}
                {userMenuOpen && (
                  <div className={`absolute top-full mt-2 w-52 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50 ${lang === "ar" ? "left-0" : "right-0"}`}>
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-sm font-semibold text-gray-800 truncate">
                        {user?.first_name} {user?.last_name}
                      </p>
                      <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                    </div>
                    <div className="py-1.5">
                      <button
                        onClick={() => { navigate(lp("/account")); setUserMenuOpen(false); }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-brand-50 hover:text-brand transition-colors"
                      >
                        <LayoutDashboard size={15} />
                        {lang === "ar" ? "لوحة التحكم" : "Dashboard"}
                      </button>
                      <button
                        onClick={() => { navigate(lp("/account?tab=orders")); setUserMenuOpen(false); }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-brand-50 hover:text-brand transition-colors"
                      >
                        <Package size={15} />
                        {lang === "ar" ? "تتبع طلباتي" : "My Orders"}
                      </button>
                      <div className="h-px bg-gray-100 mx-3 my-1" />
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <LogOut size={15} />
                        {lang === "ar" ? "تسجيل الخروج" : "Sign Out"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                aria-label="My account"
                onClick={() => setAuthOpen(true)}
                className="p-2 rounded hover:bg-black/10 transition-colors text-gray-700 hover:text-brand"
              >
                <User size={20} aria-hidden="true" />
              </button>
            )}

            {/* Cart */}
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Shopping cart, ${itemCount}`}
              className="relative p-2 rounded hover:bg-black/10 transition-colors text-gray-700 hover:text-brand"
            >
              <span ref={cartIconRef} className="block">
                <ShoppingBag size={20} aria-hidden="true" />
              </span>
              {itemCount > 0 && (
                <span
                  key={itemCount}
                  aria-hidden="true"
                  className="animate-cart-pop absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center
                    bg-brand-dark text-white text-[10px] font-bold rounded-full px-1 leading-none ring-2 ring-white"
                >
                  {itemCount > 99 ? "99+" : itemCount}
                </span>
              )}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile drawer — passes API categories */}
      <MobileDrawer
        open={drawerOpen}
        onClose={handleDrawerClose}
        id="mobile-drawer"
        categories={categories}
        catsLoading={catsLoading}
      />

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <AuthModal     open={authOpen}   onClose={() => setAuthOpen(false)} />
      <CartDrawer    open={cartOpen}   onClose={() => setCartOpen(false)} />
    </>
  );
}
