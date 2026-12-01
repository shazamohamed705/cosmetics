/**
 * DeliverySection
 *
 * Top part  → first active page from /cms/fixed-pages
 *             (image right | heading_title + title + HTML description left)
 *
 * Bottom part → 3 image cards from /about → images, each links to /about
 */
import { Link } from "react-router-dom";
import Container from "../ui/Container";
import { useFixedPages } from "../../hooks/useFixedPages";
import { useAbout }      from "../../hooks/useAbout";
import { useLangPath }   from "../../hooks/useLangPath";

/* ── Skeletons ───────────────────────────────────────────────────────────── */
function TopSkeleton() {
  return (
    <div className="flex flex-col md:flex-row gap-10 items-center animate-pulse">
      <div className="flex-1 space-y-4">
        <div className="h-3 w-28 bg-gray-200 rounded" />
        <div className="h-7 w-3/4 bg-gray-200 rounded" />
        <div className="h-3 w-full bg-gray-100 rounded" />
        <div className="h-3 w-5/6 bg-gray-100 rounded" />
      </div>
      <div className="flex-1 w-full h-64 bg-gray-200 rounded-2xl" />
    </div>
  );
}

function CardsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-12">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-56 bg-gray-200 rounded-2xl animate-pulse" />
      ))}
    </div>
  );
}

/* ── Main component ──────────────────────────────────────────────────────── */
export default function DeliverySection() {
  const lp = useLangPath();
  const { pages,   loading: pagesLoading  } = useFixedPages();
  const { images,  loading: aboutLoading  } = useAbout();

  // Exclude policy/legal pages — they should never appear in the home section
  const POLICY_SLUGS = ["returns-refunds-policy", "privacy-policy", "shipping-delivery-policy", "returns", "privacy", "shipping"];
  const page = pages.find((p) => p.is_active && !POLICY_SLUGS.includes(p.slug));
  const isLoading  = pagesLoading || aboutLoading;

  if (!isLoading && !page && images.length === 0) return null;

  return (
    <section className="py-14 md:py-20 bg-white">
      <Container>

        {/* ── Top: fixed-page info ── */}
        {pagesLoading ? <TopSkeleton /> : page && (
          <div className="flex flex-col md:flex-row gap-10 lg:gap-16 items-center">

            {/* Left: text */}
            <div className="flex-1 flex flex-col gap-4">
              {page.heading_title && (
                <span className="text-xs font-bold uppercase tracking-widest text-brand">
                  {page.heading_title}
                </span>
              )}
              <h2 className="font-serif text-2xl md:text-3xl lg:text-4xl font-semibold text-gray-900 leading-snug">
                {page.title}
              </h2>
              {page.description && (
                <div
                  className="text-sm md:text-base text-gray-500 leading-relaxed max-w-lg
                    [&_p]:mb-2 [&_p]:text-gray-500 [&_p]:text-sm [&_p]:leading-relaxed
                    [&_*]:!font-sans [&_*]:!bg-transparent [&_div]:!padding-0"
                  dangerouslySetInnerHTML={{ __html: page.description }}
                />
              )}
            </div>

            {/* Right: image */}
            {page.image && (
              <div className="flex-1 w-full overflow-hidden rounded-2xl shadow-sm">
                <img
                  src={page.image}
                  alt={page.title}
                  className="w-full h-64 md:h-80 object-cover"
                  loading="lazy"
                />
              </div>
            )}
          </div>
        )}

        {/* ── Bottom: 3 about images ── */}
        {aboutLoading ? <CardsSkeleton /> : images.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-12">
            {images.slice(0, 3).map((img) => (
              <Link
                key={img.id}
                to={lp("/about")}
                className="group relative overflow-hidden rounded-2xl shadow-sm block"
              >
                <img
                  src={img.image}
                  alt=""
                  className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                {/* subtle dark overlay on hover */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 rounded-2xl" />
              </Link>
            ))}
          </div>
        )}

      </Container>
    </section>
  );
}
