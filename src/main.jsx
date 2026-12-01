import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import "./index.css";
import router from "./app/router";
import { CartProvider }        from "./context/CartContext";
import { CurrencyProvider }    from "./context/CurrencyContext";
import { FlyingCartProvider }  from "./context/FlyingCartContext";
import { AuthProvider }        from "./context/AuthContext";
import { getSiteSettings }     from "./services/cms";

// Replace with your actual Google OAuth Client ID from Google Cloud Console
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? "";

// Apply site name + favicon from API as early as possible.
getSiteSettings().then(({ name, logo, favicon }) => {
  if (name) document.title = name;
  const icon = logo || favicon || "/logo.png";
  const link = document.getElementById("favicon") || document.querySelector("link[rel~='icon']");
  if (link) {
    link.href = icon;
  } else {
    const newLink = document.createElement("link");
    newLink.rel = "icon";
    newLink.href = icon;
    document.head.appendChild(newLink);
  }
}).catch(() => {});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <CurrencyProvider>
        <AuthProvider>
          <CartProvider>
            <FlyingCartProvider>
              <RouterProvider router={router} />
            </FlyingCartProvider>
          </CartProvider>
        </AuthProvider>
      </CurrencyProvider>
    </GoogleOAuthProvider>
  </StrictMode>
);
