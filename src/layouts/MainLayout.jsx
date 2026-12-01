import { Outlet, ScrollRestoration } from "react-router-dom";
import AnnouncementBar from "../components/layout/AnnouncementBar";
import Navbar          from "../components/layout/Navbar";
import Footer          from "../components/layout/Footer";
import { LanguageProviderInner } from "../context/LanguageContext";

/**
 * MainLayout — shared shell for every page.
 * LanguageProviderInner lives here because it needs router hooks
 * (useNavigate / useLocation) which are only available inside <RouterProvider>.
 */
export default function MainLayout() {
  return (
    <LanguageProviderInner>
      <div style={{ width: "100%" }}>
        {/* Skip-to-main link for keyboard / screen-reader users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2
            focus:z-[100] focus:px-4 focus:py-2 focus:bg-brand focus:text-white
            focus:rounded focus:text-sm focus:font-medium"
        >
          Skip to main content
        </a>

        <AnnouncementBar />
        <Navbar />

        {/* Offset for fixed Navbar (h-16) + AnnouncementBar (h-10) */}
        <div className="h-[104px]" aria-hidden="true" />

        {/* Page content injected here */}
        <Outlet />

        <Footer />
        <ScrollRestoration />
      </div>
    </LanguageProviderInner>
  );
}
