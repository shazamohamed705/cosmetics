/**
 * Loads the Google Maps JavaScript API (Places library) once.
 * Requires VITE_GOOGLE_MAPS_API_KEY (or VITE_GOOGLE_PLACES_API_KEY) in the environment.
 *
 * Returns a promise that resolves with `window.google.maps` or rejects
 * if the key is missing / script fails to load.
 */

let loadPromise = null;

export function loadGoogleMaps() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google Maps can only load in the browser."));
  }

  if (window.google?.maps?.places) {
    return Promise.resolve(window.google.maps);
  }

  if (loadPromise) return loadPromise;

  const key =
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY ||
    import.meta.env.VITE_GOOGLE_PLACES_API_KEY;
  if (!key) {
    return Promise.reject(new Error("Missing VITE_GOOGLE_MAPS_API_KEY"));
  }

  loadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-google-maps-loader="true"]');
    if (existing) {
      existing.addEventListener("load", () => {
        if (window.google?.maps?.places) resolve(window.google.maps);
        else reject(new Error("Google Maps loaded without Places library."));
      });
      existing.addEventListener("error", () => reject(new Error("Failed to load Google Maps.")));
      return;
    }

    const callbackName = "__googleMapsInit__" + Math.random().toString(36).slice(2);
    window[callbackName] = () => {
      try { delete window[callbackName]; } catch {}
      if (window.google?.maps?.places) resolve(window.google.maps);
      else reject(new Error("Google Maps loaded without Places library."));
    };

    const script = document.createElement("script");
    const params = new URLSearchParams({
      key,
      libraries: "places",
      callback: callbackName,
      loading: "async",
    });
    try {
      const lang = localStorage.getItem("site_lang");
      if (lang) params.set("language", lang);
    } catch {}

    script.src = `https://maps.googleapis.com/maps/api/js?${params.toString()}`;
    script.async = true;
    script.defer = true;
    script.dataset.googleMapsLoader = "true";
    script.onerror = () => {
      try { delete window[callbackName]; } catch {}
      loadPromise = null;
      reject(new Error("Failed to load Google Maps script."));
    };
    document.head.appendChild(script);
  });

  return loadPromise;
}

export function resetGoogleMapsLoader() {
  loadPromise = null;
}
