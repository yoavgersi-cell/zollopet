import type { Metadata } from "next";
import Link from "next/link";
import { getConfig } from "@/lib/config-store";

export const revalidate = 60;

const URL = "https://www.zollopet.com/fresh-dog-food-trust-index";
const VERIFIED = "November 2026";

export const metadata: Metadata = {
  title: "The 2026 Fresh Dog Food Trust Index",
  description:
    "An independent index of fresh dog food brands ranked by their verified Trustpilot customer-review records (rating and review volume), compiled by ZolloPet.",
  alternates: { canonical: URL },
  openGraph: {
    title: "The 2026 Fresh Dog Food Trust Index",
    description:
      "Fresh dog food brands ranked by verified Trustpilot customer-review records - independent data from ZolloPet.",
    url: URL,
    type: "article",
    images: [{ url: "https://www.zollopet.com/og.png", width: 1200, height: 630 }],
  },
};

type Ranked = { id: string; name: string; rating: number; count: number; countLabel: string };

export default async function TrustIndexPage() {
  const config = await getConfig("fresh-dog-food");
  const ranked: Ranked[] = (config.providers ?? [])
    .map((p) => {
      const rating = p.trustpilotRating ? parseFloat(p.trustpilotRating) : NaN;
      const count = p.trustpilotReviewCount
        ? parseInt(p.trustpilotReviewCount.replace(/[^0-9]/g, ""), 10)
        : NaN;
      return { id: p.id, name: p.name, rating, count, countLabel: p.trustpilotReviewCount ?? "" };
    })
    .filter((p) => Number.isFinite(p.rating) && p.rating > 0 && Number.isFinite(p.count) && p.count > 0)
    .sort((a, b) => b.rating - a.rating || b.count - a.count);

  const totalReviews = ranked.reduce((s, p) => s + p.count, 0);

  // Dataset schema - makes the index machine-readable and citeable for search
  // engines and AI. Grounded only in verified Trustpilot records.
  const datasetSchema = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "The 2026 Fresh Dog Food Trust Index",
    description:
      `An independent ranking of ${ranked.length} fresh dog food brands by their verified Trustpilot customer-review records (star rating and review volume), compiled and verified by ZolloPet in ${VERIFIED}.`,
    url: URL,
    keywords: ["fresh dog food", "Trustpilot", "pet food reviews", "dog food brands"],
    isAccessibleForFree: true,
    dateModified: "2026-11-30",
    creator: {
      "@type": "Organization",
      name: "ZolloPet",
      url: "https://www.zollopet.com",
      logo: { "@type": "ImageObject", url: "https://www.zollopet.com/zollopet.png" },
    },
    variableMeasured: ["Trustpilot star rating", "Trustpilot review count"],
    measurementTechnique: "Public Trustpilot brand-profile records, manually verified",
  };

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Fresh Dog Food Brands by Verified Trustpilot Record",
    itemListElement: ranked.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.name,
      url: `https://www.zollopet.com/fresh-dog-food/reviews/${p.id}`,
    })),
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }} />

      {/* Hero */}
      <div className="border-b border-[#EFE5CC] bg-[#FAF4E6]">
        <div className="mx-auto max-w-[900px] px-4 py-12 sm:px-6 sm:py-16">
          <p className="mb-2 text-[12px] font-bold uppercase tracking-[0.08em] text-[#1F4A33]">
            Independent Data · Verified {VERIFIED}
          </p>
          <h1 className="text-[28px] font-extrabold leading-tight text-[#22362A] sm:text-[38px]">
            The 2026 Fresh Dog Food Trust Index
          </h1>
          <p className="mt-4 max-w-[640px] text-[16px] leading-relaxed text-gray-600">
            Which fresh dog food brands do real customers actually trust? We ranked
            the major fresh dog food services by their verified Trustpilot
            records - star rating first, then review volume - drawn from{" "}
            <strong>{totalReviews.toLocaleString()}</strong> public customer reviews
            across <strong>{ranked.length}</strong> brands. No opinions, no
            affiliate weighting: just the public trust signal, verified by hand.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[900px] px-4 py-10 sm:px-6">
        {/* The ranked table */}
        <section className="mb-10 overflow-hidden rounded-xl border border-gray-200 bg-white">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-[12px] uppercase tracking-wide text-gray-500">
                <th className="px-4 py-3 font-bold">#</th>
                <th className="px-4 py-3 font-bold">Brand</th>
                <th className="px-4 py-3 font-bold">Trustpilot Rating</th>
                <th className="px-4 py-3 font-bold">Reviews</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map((p, i) => (
                <tr key={p.id} className="border-b border-gray-100 last:border-0">
                  <td className="px-4 py-4 text-[15px] font-bold text-[#1F4A33]">{i + 1}</td>
                  <td className="px-4 py-4">
                    <Link
                      href={`/fresh-dog-food/reviews/${p.id}`}
                      className="text-[15px] font-bold text-[#22362A] hover:text-[#1F4A33] hover:underline"
                    >
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-4 py-4 text-[15px] font-semibold text-[#22362A]">
                    <span className="text-[#D99E1B]">★</span> {p.rating.toFixed(1)}
                    <span className="text-[13px] font-normal text-gray-400"> / 5</span>
                  </td>
                  <td className="px-4 py-4 text-[14px] text-gray-600">{p.countLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Methodology */}
        <section className="mb-10">
          <h2 className="mb-4 text-[22px] font-bold text-[#22362A]">How we compiled this</h2>
          <div className="space-y-3 text-[15.5px] leading-[1.75] text-gray-600">
            <p>
              Every figure in this index is a public Trustpilot record that we read
              and verified by hand in {VERIFIED}. We rank by star rating first and
              review volume second, because a high rating earned across thousands of
              reviews is a stronger trust signal than the same rating from a handful.
            </p>
            <p>
              We include only brands with a public Trustpilot profile, so a brand&rsquo;s
              absence here means we had no verified record to publish - not a judgement.
              We don&rsquo;t weight the ranking by any affiliate relationship, and we
              don&rsquo;t invent or estimate numbers: where we haven&rsquo;t verified a
              figure, it isn&rsquo;t in the table. Customer-review scores are one input
              among several in our full{" "}
              <Link href="/fresh-dog-food/how-we-rank" className="font-semibold text-[#1F4A33] hover:underline">
                ranking methodology
              </Link>
              , which also weighs value, product quality, customer experience and flexibility.
            </p>
          </div>
        </section>

        {/* Cite this - link-building mechanic */}
        <section className="mb-10 rounded-xl border border-[#1F4A33]/20 bg-[#1F4A33]/[0.03] p-6">
          <h2 className="mb-2 text-[18px] font-bold text-[#22362A]">Citing this data</h2>
          <p className="mb-3 text-[14.5px] leading-relaxed text-gray-600">
            Journalists, bloggers and researchers are welcome to reference the Fresh
            Dog Food Trust Index. Please credit ZolloPet with a link to this page:
          </p>
          <div className="rounded-lg border border-gray-200 bg-white p-3 text-[13.5px] text-gray-700">
            Source: ZolloPet, &ldquo;The 2026 Fresh Dog Food Trust Index,&rdquo;{" "}
            <span className="text-[#1F4A33]">zollopet.com/fresh-dog-food-trust-index</span>
          </div>
        </section>

        {/* Links */}
        <section>
          <h2 className="mb-4 text-[20px] font-bold text-[#22362A]">Explore the brands</h2>
          <div className="flex flex-wrap gap-3">
            {ranked.map((p) => (
              <Link
                key={p.id}
                href={`/fresh-dog-food/reviews/${p.id}`}
                className="inline-flex items-center rounded-lg border border-gray-200 bg-white px-4 py-2 text-[14px] font-semibold text-[#22362A] transition-colors hover:border-[#1F4A33]/30 hover:text-[#1F4A33]"
              >
                {p.name} review →
              </Link>
            ))}
          </div>
          <p className="mt-6 text-[15px] text-gray-600">
            See how these brands compare on everything else in our{" "}
            <Link href="/fresh-dog-food" className="font-semibold text-[#1F4A33] hover:underline">
              full fresh dog food comparison
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
