import { useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import Container from "../components/ui/Container";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import { useLangPath } from "../hooks/useLangPath";
import ProfileTab  from "../components/dashboard/ProfileTab";
import AddressTab  from "../components/dashboard/AddressTab";
import OrdersTab   from "../components/dashboard/OrdersTab";
import WishlistTab from "../components/dashboard/WishlistTab";

const T = {
  en: {
    pageTitle:   "My Account",
    welcome:     "Welcome back,",
    signOut:     "Sign Out",
    tabs: { profile: "Profile", addresses: "Addresses", orders: "Orders", wishlist: "Wishlist" },
  },
  ar: {
    pageTitle:   "حسابي",
    welcome:     "مرحباً بعودتك،",
    signOut:     "تسجيل الخروج",
    tabs: { profile: "الملف الشخصي", addresses: "عناويني", orders: "طلباتي", wishlist: "المفضلة" },
  },
};

export default function Account() {
  const { isLoggedIn, user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get("tab") ?? "profile");
  const [mobileOpen, setMobileOpen] = useState(false);
  const { lang } = useLang();
  const lp = useLangPath();
  const tr = T[lang] ?? T.ar;

  const TABS = [
    { id: "profile",   label: tr.tabs.profile,   icon: ( <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg> ) },
    { id: "addresses", label: tr.tabs.addresses,  icon: ( <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg> ) },
    { id: "orders",    label: tr.tabs.orders,     icon: ( <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg> ) },
    { id: "wishlist",  label: tr.tabs.wishlist,   icon: ( <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg> ) },
  ];

  if (!isLoggedIn) {
    return <Navigate to={lp("/")} replace />;
  }

  function handleLogout() {
    logout();
    navigate(lp("/"));
  }

  const activeTabObj = TABS.find((t) => t.id === activeTab);

  return (
    <main id="main-content" tabIndex={-1}>
      <section className="py-10 md:py-16 min-h-screen bg-gray-50/50">
        <Container>

          {/* Page heading */}
          <div className="mb-8">
            <h1 className="font-serif text-3xl md:text-4xl font-semibold text-gray-900">{tr.pageTitle}</h1>
            <p className="text-gray-400 text-sm mt-1">
              {tr.welcome} <span className="text-gray-600 font-medium">{user?.first_name ?? "there"}</span>
            </p>
          </div>

          <div className="flex flex-col md:flex-row gap-6 md:gap-8">

            {/* ── Sidebar ── */}
            <aside className="w-full md:w-60 flex-shrink-0">

              {/* Mobile tab selector */}
              <div className="md:hidden mb-4 relative">
                <button
                  onClick={() => setMobileOpen((o) => !o)}
                  className="w-full flex items-center justify-between gap-3 bg-white border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium text-gray-800 shadow-sm"
                  aria-expanded={mobileOpen}
                  aria-haspopup="listbox"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="shrink-0">{activeTabObj?.icon}</span>
                    <span className="truncate text-start">{activeTabObj?.label}</span>
                  </span>
                  <svg className={`w-4 h-4 text-gray-400 shrink-0 transition-transform ${mobileOpen ? "rotate-180" : ""}`}
                    fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {mobileOpen && (
                  <div
                    className="absolute start-0 end-0 top-full mt-1 z-20 w-full bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm"
                    role="listbox"
                  >
                    {TABS.map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => { setActiveTab(tab.id); setMobileOpen(false); }}
                        className={`w-full flex items-center gap-3 px-4 py-3 text-sm text-start transition ${
                          activeTab === tab.id
                            ? "bg-[#C08666]/10 text-[#C08666] font-semibold"
                            : "text-gray-600 hover:bg-gray-50"
                        }`}
                        role="option"
                        aria-selected={activeTab === tab.id}
                      >
                        <span className="shrink-0">{tab.icon}</span>
                        <span className="truncate">{tab.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Desktop sidebar */}
              <nav className="hidden md:flex flex-col gap-1 bg-white rounded-2xl border border-gray-100 p-3 shadow-sm sticky top-28">
                {/* User info */}
                <div className="flex items-center gap-3 px-3 py-3 mb-2 border-b border-gray-100">
                  <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand font-bold text-sm select-none">
                    {user?.first_name?.[0]?.toUpperCase() ?? "U"}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {user?.first_name} {user?.last_name}
                    </p>
                    <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                  </div>
                </div>

                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm transition ${
                      activeTab === tab.id
                        ? "bg-[#C08666]/10 text-[#C08666] font-semibold"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm text-gray-400 hover:text-red-500 hover:bg-red-50 transition mt-2 border-t border-gray-100 pt-3"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  {tr.signOut}
                </button>
              </nav>
            </aside>

            {/* ── Main content ── */}
            <div className="flex-1 min-w-0 bg-white rounded-2xl border border-gray-100 p-6 md:p-8 shadow-sm">
              {activeTab === "profile"   && <ProfileTab />}
              {activeTab === "addresses" && <AddressTab />}
              {activeTab === "orders"    && <OrdersTab />}
              {activeTab === "wishlist"  && <WishlistTab />}
            </div>

          </div>

          {/* Mobile logout button */}
          <div className="md:hidden mt-6">
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-3 border border-gray-200 rounded-2xl text-sm text-gray-500 hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              {tr.signOut}
            </button>
          </div>

        </Container>
      </section>
    </main>
  );
}
