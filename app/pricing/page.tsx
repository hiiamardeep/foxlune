import Link from "next/link";

export default function PricingPage() {
  return (
    <main className="pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-2 bg-foxOrange/10 text-foxOrange text-sm font-manrope font-medium rounded-full mb-6">
            Pricing Packages
          </span>
          <h2 className="font-manrope font-bold text-4xl text-midnightNavy">
            Affordable Plans for Every Stage
          </h2>
        </div>

        {/* Digital Marketing Packages */}
        <div className="mb-20">
          <h3 className="font-manrope font-semibold text-2xl text-midnightNavy mb-10">
            Digital Marketing Plans
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <PricingPackage
              name="Digital Starter"
              price="5,999"
              cycle="monthly"
              features={[
                "8 social media creatives",
                "Captions and content planning",
                "Social media scheduling",
                "Google Business Profile optimisation",
                "Monthly performance report",
              ]}
              ctaText="Get Quotation"
              ctaHref="#contact"
            />
            <PricingPackage
              name="Business Growth"
              price="9,999"
              cycle="monthly"
              isPopular
              features={[
                "12 social media creatives",
                "4 short-form video edits",
                "Social media management",
                "Local SEO optimisation",
                "Google Business Profile management",
                "One campaign setup",
                "Monthly performance report",
              ]}
              ctaText="Get Quotation"
              ctaHref="#contact"
            />
            <PricingPackage
              name="Growth Plus"
              price="17,999"
              cycle="monthly"
              features={[
                "16 social media creatives",
                "6 short-form video edits",
                "Advanced social media management",
                "SEO activities",
                "Meta Ads management",
                "Landing page monitoring",
                "Lead tracking",
                "Monthly strategy report",
              ]}
              ctaText="Get Quotation"
              ctaHref="#contact"
            />
          </div>
          <div className="mt-8 pt-8 border-t border-slateGrey/20">
            <p className="text-sm text-slateGrey mb-4">
              Advertising spend is separate. Domain and hosting are billed separately where applicable.
            </p>
            <p className="text-xs text-slateGrey">
              Custom requirements receive individual quotations. Final prices depend on scope and deliverables.
            </p>
          </div>
        </div>

        {/* Website Development Pricing */}
        <div>
          <h3 className="font-manrope font-semibold text-2xl text-midnightNavy mb-10">
            Website Development - One-Time Pricing
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <PricingPackage
              name="Landing Page"
              price="9,999"
              cycle="one-time"
              isWebsite
              features={[
                "Landing page: Starting ₹9,999",
              ]}
              ctaText="Request Custom Quote"
              ctaHref="#contact"
            />
            <PricingPackage
              name="Business Website"
              price="19,999"
              cycle="one-time"
              isWebsite
              features={[
                "Business website: Starting ₹19,999",
              ]}
              ctaText="Request Custom Quote"
              ctaHref="#contact"
            />
            <PricingPackage
              name="Professional Website"
              price="34,999"
              cycle="one-time"
              isWebsite
              features={[
                "Professional website: Starting ₹34,999",
              ]}
              ctaText="Request Custom Quote"
              ctaHref="#contact"
            />
            <PricingPackage
              name="E-Commerce Website"
              price="39,999"
              cycle="one-time"
              isWebsite
              features={[
                "E-commerce website: Starting ₹39,999",
              ]}
              ctaText="Request Custom Quote"
              ctaHref="#contact"
            />
          </div>
          <p className="mt-6 text-sm text-slateGrey">
            Advertising spend and domain/hosting are billed separately. Custom requirements receive
            individual quotations. Final prices depend on scope and deliverables.
          </p>
        </div>

        {/* CTA Section */}
        <div className="mt-20 pt-20 border-t border-slateGrey/20 text-center">
          <h3 className="font-manrope font-bold text-3xl text-midnightNavy mb-6">
            Ready to Invest in Growth?
          </h3>
          <p className="font-inter text-lg text-slateGrey mb-8 max-w-2xl mx-auto">
            Choose a package that fits your budget or request a custom quotation for your specific
            business needs. Our team is ready to help you build a stronger digital presence.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="#contact"
              className="font-manrope font-medium text-warmWhite bg-foxOrange px-6 py-3 rounded-full hover:bg-orange-600 transition-colors"
            >
              Get Free Consultation
            </Link>
            <Link
              href="/services"
              className="font-manrope font-medium text-foxOrange bg-warmWhite px-6 py-3 rounded-full border border-foxOrange/20 hover:border-foxOrange transition-colors"
            >
              Explore Services
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

/* Pricing Package Component */
function PricingPackage({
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
      className={`bg-white rounded-2xl p-6 border-even border-slateGrey/20 ${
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