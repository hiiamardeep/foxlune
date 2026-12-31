import Link from "next/link";

export default function IndustriesPage() {
  return (
    <main className="pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-2 bg-foxOrange/10 text-foxOrange text-sm font-manrope font-medium rounded-full mb-6">
            Industries Served
          </span>
          <h2 className="font-manrope font-bold text-4xl text-midnightNavy">
            Businesses We Partner With
          </h2>
        </div>

        {/* Industries Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <IndustryCard
            title="Restaurants & Hospitality"
            description="Menu websites, online ordering systems, social media marketing for food businesses. We help restaurants attract more diners and build loyalty through strategic digital presence."
            icon="Utensils"
            ctaText="See How We Help"
            ctaHref="/contact"
          />
          <IndustryCard
            title="Healthcare & Clinics"
            description="Professional websites, appointment scheduling, local SEO for medical practices. We help clinics attract new patients and build trust in the community."
            icon="Stethoscope"
            ctaText="See How We Help"
            ctaHref="/contact"
          />
          <IndustryCard
            title="Education & Training"
            description="Course websites, enrollment marketing, institutional branding. We help educational institutions attract students and grow enrollment."
            icon="BookOpen"
            ctaText="See How We Help"
            ctaHref="/contact"
          />
          <IndustryCard
            title="Retail & Shopping"
            description="E-commerce websites, product catalogs, social media management. We help retailers reach more customers and increase sales online."
            icon="ShoppingBag"
            ctaText="See How We Help"
            ctaHref="/contact"
          />
          <IndustryCard
            title="Real Estate"
            description="Property listings, virtual tours, lead generation websites. We help real estate professionals connect with serious buyers."
            icon="MapPin"
            ctaText="See How We Help"
            ctaHref="/contact"
          />
          <IndustryCard
            title="Professional Services"
            description="Portfolio websites, lead generation, business automation. We help consultants and firms establish credibility and attract premium clients."
            icon="Briefcase"
            ctaText="See How We Help"
            ctaHref="/contact"
          />
          <IndustryCard
            title="Startups & Small Business"
            description="Brand identity, MVP websites, growth marketing. We help startups launch quickly and grow sustainably."
            icon="Server"
            ctaText="See How We Help"
            ctaHref="/contact"
          />
        </div>
      </div>
    </main>
  );
}

/* Industry Card Component */
function IndustryCard({
  title,
  description,
  icon,
  ctaText,
  ctaHref,
}: {
  title: string;
  description: string;
  icon: string;
  ctaText: string;
  ctaHref: string;
}) {
  const icons = {
    Utensils: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polygon points="2 3 7 13 12 13 17 3"></polygon>
        <line x1="12" y1="3" x2="12" y2="13"></line>
        <line x1="17" y1="3" x2="22" y2="13"></line>
      </svg>
    ),
    Stethoscope: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 9l9 6 9-6v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9z"></path>
        <line x1="3" y1="12" x2="7" y2="12"></line>
        <line x1="21" y1="12" x2="17" y2="12"></line>
        <path d="M9 20a2 2 0 0 1-2-2H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4z"></path>
      </svg>
    ),
    BookOpen: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6l2-3h9a2 2 0 0 1 2 2z"></path>
        <line x1="17" y1="13" x2="23" y2="13"></line>
        <line x1="17" y1="17" x2="23" y2="17"></line>
      </svg>
    ),
    ShoppingBag: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M22 2L14 7h-4l-4 4H5l-5 5L3 7l2-3H3c-1 0-1-1-1-2V2c0-1 1-2 1-2h4l1-3h10l1 3h2a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1z"></path>
        <line x1="14" y1="2" x2="14" y2="8"></line>
        <line x1="10" y1="2" x2="10" y2="4"></line>
        <line x1="20" y1="2" x2="20" y2="7"></line>
        <line x1="16" y1="7" x2="16" y2="7"></line>
      </svg>
    ),
    MapPin: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
        <circle cx="12" cy="10" r="3"></circle>
      </svg>
    ),
    Briefcase: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 14l-5-5l-7 2l-3-7L2 7l3 7l2-3z"></path>
        <rect x="2" y="6" width="20" height="14" rx="2" ry="2"></rect>
      </svg>
    ),
    Server: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
        <line x1="10" y1="3" x2="10" y2="15"></line>
        <line x1="14" y1="3" x2="14" y2="15"></line>
        <line x1="3" y1="10" x2="21" y2="10"></line>
        <line x1="3" y1="14" x2="21" y2="14"></line>
      </svg>
    ),
  };

  return (
    <div
      className="bg-white rounded-2xl p-6 border border-foxOrange/10 hover:border-foxOrange/20 transition-colors"
    >
      <div className="w-12 h-12 mx-auto mb-4 flex items-center justify-center rounded-lg bg-foxOrange/5">
        {icons[icon]}
      </div>
      <h3 className="font-manrope font-semibold text-lg text-midnightNavy mb-2">
        {title}
      </h3>
      <p className="text-sm text-slateGrey leading-relaxed">
        {description}
      </p>
      <div className="mt-4">
        <Link
          href={ctaHref}
          className="font-manrope font-medium text-foxOrange hover:text-foxOrange/90 transition-colors"
        >
          {ctaText}
        </Link>
      </div>
    </div>
  );
}
