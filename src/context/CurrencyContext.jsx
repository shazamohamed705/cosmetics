import { createContext, useContext, useState } from "react";
import { SITE_CONFIG } from "../config/site";

const CurrencyContext = createContext(null);

export function CurrencyProvider({ children }) {
  const [currency, setCurrency] = useState(SITE_CONFIG.defaultCurrency);

  /**
   * Format a numeric price — always uses Western (ASCII) digits.
   * Returns plain text; wrap in <span dir="ltr"> at render site.
   */
  function formatPrice(amount) {
    const num = Number(amount) || 0;
    const formatted = num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return currency + " " + formatted;
  }

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatPrice, currencies: SITE_CONFIG.currencies }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside <CurrencyProvider>");
  return ctx;
}
