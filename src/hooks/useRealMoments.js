/**
 * useRealMoments.js — Fetches the "real-moments-real-glow" CMS section.
 *
 * Returns:
 *  - title   : string
 *  - images  : string[]   (URL array)
 *  - video   : string | null
 *  - loading : boolean
 *  - error   : Error | null
 */

import { useEffect, useState } from "react";
import { getFixedSection } from "../services/cms";
import { useLang } from "../context/LanguageContext";

const SLUG = "real-moments-real-glow";

const FALLBACK_TITLE = {
  ar: "لحظات حقيقية. بريق حقيقي.",
  en: "Real Moments. Real Glow.",
};

export function useRealMoments() {
  const { lang } = useLang();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    setLoading(true);
    setData(null);
    getFixedSection(SLUG)
      .then(setData)
      .catch(setError)
      .finally(() => setLoading(false));
  }, [lang]);

  const images = data?.images ?? (data?.image ? [data.image] : []);
  const videos = Array.isArray(data?.videos) ? data.videos : (data?.video ? [data.video] : []);

  return {
    title  : data?.heading_title ?? data?.title ?? FALLBACK_TITLE[lang] ?? FALLBACK_TITLE.en,
    images,
    videos,
    video  : videos[0] ?? null,
    loading,
    error,
  };
}
