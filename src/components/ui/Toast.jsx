import { useEffect, useState } from "react";
import { X, AlertCircle, CheckCircle } from "lucide-react";

/**
 * Toast — simple auto-dismissing notification.
 *
 * Usage:
 *   <Toast message="Out of stock" type="error" onClose={() => setMsg(null)} />
 *
 * Props:
 *   message  : string
 *   type     : "error" | "success"  (default "error")
 *   duration : ms before auto-dismiss (default 3500)
 *   onClose  : () => void
 */
export default function Toast({ message, type = "error", duration = 3500, onClose }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!message) return;
    // Trigger enter animation
    const show = requestAnimationFrame(() => setVisible(true));
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 300); // wait for fade-out before removing
    }, duration);
    return () => { cancelAnimationFrame(show); clearTimeout(timer); };
  }, [message, duration, onClose]);

  if (!message) return null;

  const isError = type === "error";

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`
        fixed bottom-6 left-1/2 z-[9999]
        flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg
        text-sm font-medium max-w-xs w-max
        transition-all duration-300 ease-out
        -translate-x-1/2
        ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}
        ${isError
          ? "bg-red-50 text-red-700 border border-red-200"
          : "bg-green-50 text-green-700 border border-green-200"}
      `}
    >
      {isError
        ? <AlertCircle size={16} className="shrink-0 text-red-500" aria-hidden="true" />
        : <CheckCircle size={16} className="shrink-0 text-green-500" aria-hidden="true" />
      }
      <span>{message}</span>
      <button
        onClick={() => { setVisible(false); setTimeout(onClose, 300); }}
        aria-label="Dismiss"
        className="ml-1 text-current opacity-50 hover:opacity-100 transition-opacity"
      >
        <X size={14} />
      </button>
    </div>
  );
}
