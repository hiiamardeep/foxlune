import Link from "next/link";

export default function PricingPackage({
  name,
  price,
  cycle,
  isPopular,
  features,
  ctaText,
  ctaHref,
  isWebsite,
}: {
  name: string;
  price: string | number;
  cycle: "monthly" | "one-time";
  isPopular?: boolean;
  features: string[];
  ctaText: string;
  ctaHref: string;
  isWebsite?: boolean;
}) {
  const priceSuffix = cycle === "monthly" ? "/month" : "";
  const priceDisplay = isWebsite ? `Starting ₹${price}` : `₹${price}${priceSuffix}`;

  return (
    <div
      className={`bg-white rounded-2xl p-6 border border-slateGrey/20 ${
        isPopular
          ? "border-foxOrange/30 bg-foxOrange/5"
          : "hover:border-foxOrange/20 hover:bg-foxOrange/5 transition-colors"
      }`}
    >
      <div className="flex items-baseline justify-between mb-4">
        <span className="font-manrope font-semibold text-lg text-midnightNavy">
          {name}
        </span>
        {isPopular && (
          <span className="text-foxOrange text-sm font-medium">
            Most Popular
          </span>
        )}
      </div>
      <p className="font-manrope font-bold text-3xl text-foxOrange mb-6">
        {priceDisplay}
      </p>
      <ul className="space-y-3 text-sm text-slateGrey">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start gap-3">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--color-success)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 6L9 17l-5-5" />
            </svg>
            <span>{feature}</span>
          </li>
        ))}
      </ul>
      <div className="mt-6">
        <Link
          href={ctaHref}
          className="font-manrope font-medium text-foxOrange bg-warmWhite px-4 py-2 rounded-full border border-foxOrange/20 hover:border-foxOrange transition-colors"
        >
          {ctaText}
        </Link>
      </div>
    </div>
  );
}
