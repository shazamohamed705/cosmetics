import { createBrowserRouter } from "react-router-dom";
import MainLayout      from "../layouts/MainLayout";
import Home            from "../pages/Home";
import Collection      from "../pages/Collection";
import ProductDetails  from "../pages/ProductDetails";
import Cart            from "../pages/Cart";
import Checkout        from "../pages/Checkout";
import Account         from "../pages/Account";
import About           from "../pages/About";
import Contact         from "../pages/Contact";
import BlogPost        from "../pages/BlogPost";
import BlogList        from "../pages/BlogList";
import PolicyPage      from "../pages/PolicyPage";
import OrderTracking   from "../pages/OrderTracking";
import Offers          from "../pages/Offers";
import PromotionPage   from "../pages/PromotionPage";
import SkinTypeProducts from "../pages/SkinTypeProducts";
import NotFound        from "../pages/NotFound";

/** Page routes shared between /ar/* and /en/* */
const pageRoutes = [
  { index: true,                           element: <Home /> },
  { path: "collections/:slug",             element: <Collection /> },
  { path: "collections/:slug/:sub",        element: <Collection /> },
  { path: "collections",                   element: <Collection /> },
  { path: "brands/:brandId",               element: <Collection /> },
  { path: "brand/:brandId",                element: <Collection /> },
  { path: "products",                      element: <Collection /> },
  { path: "offers",                        element: <Offers /> },
  { path: "promotions",                    element: <PromotionPage /> },
  { path: "promotions/:idOrSlug",          element: <PromotionPage /> },
  { path: "products/:productId",           element: <ProductDetails /> },
  { path: "cart",                          element: <Cart /> },
  { path: "checkout",                      element: <Checkout /> },
  { path: "account",                       element: <Account /> },
  { path: "orders/:referenceId",           element: <OrderTracking /> },
  { path: "about",                         element: <About /> },
  { path: "contact",                       element: <Contact /> },
  { path: "blog/:id",                      element: <BlogPost /> },
  { path: "blog",                          element: <BlogList /> },
  { path: "privacy",                       element: <PolicyPage /> },
  { path: "returns",                       element: <PolicyPage /> },
  { path: "shipping",                      element: <PolicyPage /> },
  { path: "pages/:slug",                   element: <PolicyPage /> },  { path: "pages/:slug",                   element: <PolicyPage /> },
  { path: "skin-type/:id",                 element: <SkinTypeProducts /> },
];

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      // /ar/* routes
      { path: "ar",  children: pageRoutes },
      // /en/* routes
      { path: "en",  children: pageRoutes },
      // root redirect — LanguageProviderInner handles the redirect
      { index: true, element: <Home /> },
      // catch-all
      { path: "*",   element: <NotFound /> },
    ],
  },
]);

export default router;
