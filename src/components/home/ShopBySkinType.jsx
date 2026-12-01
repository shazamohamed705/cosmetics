/**
 * ShopBySkinType.jsx — "Shop by Skin Type" home section.
 *
 * Shows full-width skin type image cards.
 * Clicking any card navigates to /collections?application_id=X&application_name=Y
 * which displays the products inside Collection.jsx.
 */

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Container from "../ui/Container";
import { useLang } from "../../context/LanguageContext";
import { getApplications } from "../../services/applications";

const T = {
  en: { heading: "Shop by Skin Type" },
  ar: { heading: "تسوّق حسب نوع بشرتك" },
};

function TabSkeleton() {
  return (
    <div className="grid grid-cols-3 gap-3 md:gap-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="animate-pulse bg-gray-200 rounded-sm aspect-[3/4]" />
      ))}
    </div>
  );
}

export default function ShopBySkinType() {
  const { lang }  = useLang();
  const tr        = T[lang] ?? T.en;

  const [skinTypes,   setSkinTypes]   = useState([]);
  const [loadingTabs, setLoadingTabs] = useState(true);

  useEffect(() => {
    getApplications()
      .then((data) => setSkinTypes(data.filter((a) => a.is_active)))
      .catch(() => {})
      .finally(() => setLoadingTabs(false));
  }, []);

  if (!loadingTabs && skinTypes.length === 0) return null;

  return (
    <section className="py-12 md:py-16 bg-white">
      <Container>

        <h2 className="text-center text-2xl md:text-3xl font-bold uppercase tracking-widest text-gray-900 mb-8">
          {tr.heading}
        </h2>

        {loadingTabs ? (
          <TabSkeleton />
        ) : (
          <div
            className="grid gap-3 md:gap-4"
            style={{ gridTemplateColumns: `repeat(${skinTypes.length}, 1fr)` }}
          >
            {skinTypes.map((type) => {
              const url = `/collections?application_id=${type.id}&application_name=${encodeURIComponent(type.name)}`;
              return (
                <Link
                  key={type.id}
                  to={url}
                  className="relative overflow-hidden rounded-sm aspect-[3/4] md:aspect-[2/3] lg:aspect-[3/4] group hover:shadow-2xl transition-all duration-300"
                >
                  {type.image ? (
                    <img
                      src={type.image}
                      alt={type.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400 text-3xl font-serif">
                      {type.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                  <span className="absolute bottom-5 left-0 right-0 text-center text-white text-sm md:text-base font-bold uppercase tracking-[0.25em]">
                    {type.name}
                  </span>
                </Link>
              );
            })}
          </div>
        )}

      </Container>
    </section>
  );
}
