/**
 * Price — renders a formatted price always in LTR with Western digits.
 * Uses Inter font to avoid Arabic-Indic digit substitution from Calvino Arabic.
 *
 * Usage: <Price amount={99.5} />
 */
import { useCurrency } from "../../context/CurrencyContext";

export default function Price({ amount, className = "" }) {
  const { formatPrice } = useCurrency();
  return (
    <span
      dir="ltr"
      className={className}
      style={{ fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif", unicodeBidi: "isolate" }}
    >
      {formatPrice(amount)}
    </span>
  );
}
