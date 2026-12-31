import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";

export default function HomePage() {
  return (
    <main className="relative">
      {/* Header */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-midnightNavy/90 backdrop-blur-sm border-b border-slateGrey/20">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link
            className="font-manrope font-bold text-2xl text-warmWhite hover:text-foxOrange transition-colors"
            href="/"
          >
            Foxlune
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <Link
              href="#services"
              className="font-medium text-slateGrey hover:text-foxOrange transition-colors"
            >
              Services
            </Link>
            <Link
              href="#pricing"
              className="font-medium text-slateGrey hover:text-foxOrange transition-colors"
            >
              Pricing
            </Link>
            <Link
              href="#contact"
              className="font-medium text-slateGrey hover:text-foxOrange transition-colors"
            >
              Contact
            </Link>
          </div>
          <button
            className="md:hidden text-warmWhite"
            aria-label="Open menu"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen bg-midnightNavy flex items-center justify-center px-6 py-24">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-block mb-6">
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--color-fox-orange)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
              <polyline points="12 18 12 16 8 14" />
            </svg>
          </div>
          <h1 className="font-manrope font-extrabold text-5xl sm:text-6xl lg:text-7xl text-warmWhite leading-tight mb-4">
            "Your Business Deserves a Stronger Digital Presence."
          </h1>
          <p className="font-inter text-lg text-slateGrey max-w-2xl mx-auto mb-8 leading-relaxed">
            "From high-performing websites to strategic digital marketing, Foxlune helps businesses attract customers, build trust and grow online."
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="#contact"
              className="font-manrope font-medium text-warmWhite bg-foxOrange px-6 py-3 rounded-full hover:bg-orange-600 transition-colors"
            >
              Get a Free Consultation
            </Link>
            <Link
              href="#services"
              className="font-manrope font-medium text-foxOrange bg-warmWhite px-6 py-3 rounded-full border border-foxOrange/20 hover:border-foxOrange transition-colors"
            >
              Explore Services
            </Link>
          </div>
          <div className="mt-12 pt-8 border-t border-slateGrey/20">
            <p className="text-sm text-slateGrey">
              "We don't just build digital experiences — we build business growth."
            </p>
          </div>
        </div>
      </section>

      {/* Featured Services */}
      <section className="py-24 px-6 bg-softBackground">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <span className="inline-block px-4 py-2 bg-white text-foxOrange text-sm font-manrope font-medium rounded-full mb-6">
              Featured Services
            </span>
            <h2 className="font-manrope font-bold text-4xl text-midnightNavy">
              What We Offer
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Digital Marketing Service Card */}
            <div
              className="group bg-warmWhite rounded-2xl p-6 hover:shadow-lg hover:transition-shadow duration-300 transform group-hover:translate-y-[-4] hover:bg-foxOrange/5"
            >
              <div className="w-12 h-12 flex items-center justify-center mb-4 bg-foxOrange/10 rounded-lg group-hover:bg-foxOrange/20 transition-colors">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--color-fox-orange)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
              </div>
              <h3 className="font-manrope font-semibold text-lg text-midnightNavy mb-2">
                Digital Marketing
              </h3>
              <p className="text-sm text-slateGrey leading-relaxed">
                Comprehensive digital marketing strategies including social media, SEO, and paid advertising
              </p>
            </div>

            {/* Web Development Service Card */}
            <div
              className="group bg-warmWhite rounded-2xl p-6 hover:shadow-lg hover:transition-shadow duration-300 transform group-hover:translate-y-[-4] hover:bg-foxOrange/5"
            >
              <div className="w-12 h-12 flex items-center justify-center mb-4 bg-foxOrange/10 rounded-lg group-hover:bg-foxOrange/20 transition-colors">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--color-fox-orange)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <line x1="3" y1="9" x2="21" y2="9" />
                  <line x1="9" y1="21" x2="9" y2="9" />
                </svg>
              </div>
              <h3 className="font-manrope font-semibold text-lg text-midnightNavy mb-2">
                Web Development
              </h3>
              <p className="text-sm text-slateGrey leading-relaxed">
                Professional websites and web applications tailored to your business needs
              </p>
            </div>

            {/* IT Solutions Service Card */}
            <div
              className="group bg-warmWhite rounded-2xl p-6 hover:shadow-lg hover:transition-shadow duration-300 transform group-hover:translate-y-[-4] hover:bg-foxOrange/5"
            >
              <div className="w-12 h-12 flex items-center justify-center mb-4 bg-foxOrange/10 rounded-lg group-hover:bg-foxOrange/20 transition-colors">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--color-fox-orange)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82c0 1.1-.9 2-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h5.5l8 3a2 2 0 0 0 3.92 0z" />
                </svg>
              </div>
              <h3 className="font-manrope font-semibold text-lg text-midnightNavy mb-2">
                IT Solutions
              </h3>
              <p className="text-sm text-slateGrey leading-relaxed">
                Business automation, integrations and custom software solutions
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Foxlune */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="inline-block px-4 py-2 bg-foxOrange/10 text-foxOrange text-sm font-manrope font-medium rounded-full mb-6">
                Why Choose Us
              </span>
              <h2 className="font-manrope font-bold text-4xl text-midnightNavy mb-6">
                A Trusted Partner for Growth
              </h2>
              <p className="font-inter text-lg text-slateGrey leading-relaxed mb-6">
                We combine creativity with technology to deliver measurable results for businesses of all sizes.
              </p>
              <ul className="space-y-4 text-left text-sm">
                <li className="font-manrope flex items-start gap-3">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="var(--color-success)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14" />
                    <path d="M12 5l7 7-7 7" />
                  </svg>
                  <span>Proven track record of helping businesses grow online</span>
                </li>
                <li className="font-manrope flex items-start gap-3">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="var(--color-success)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14" />
                    <path d="M12 5l7 7-7 7" />
                  </svg>
                  <span>Transparent pricing with no hidden costs</span>
                </li>
                <li className="font-manrope flex items-start gap-3">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="var(--color-success)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14" />
                    <path d="M12 5l7 7-7 7" />
                  </svg>
                  <span>Dedicated support and regular communication</span>
                </li>
                <li className="font-manrope flex items-start gap-3">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="var(--color-success)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14" />
                    <path d="M12 5l7 7-7 7" />
                  </svg>
                  <span>Local expertise in the Kerala market</span>
                </li>
              </ul>
            </div>
            <div className="relative">
              <div className="absolute -top-6 -right-6 bg-midnightNavy rounded-full w-32 h-32 opacity-5">
                {/* Decorative circle */}
              </div>
              <Image
                src="/placeholder-fox.svg"
                alt="Fox illustration"
                width={400}
                height={400}
                className="rounded-2xl object-cover border border-white/10"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Industries Served */}
      <section className="py-24 px-6 bg-midnightNavy">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <span className="inline-block px-4 py-2 bg-foxOrange/10 text-foxOrange text-sm font-manrope font-medium rounded-full mb-6">
              Industries Served
            </span>
            <h2 className="font-manrope font-bold text-4xl text-warmWhite">
              Businesses We Work With
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <ProjectCategoryCard
              title="Restaurants & Hospitality"
              description="Menu websites, online ordering systems, social media marketing for food businesses"
              icon="Utensils"
            />
            <ProjectCategoryCard
              title="Healthcare & Clinics"
              description="Professional websites, appointment scheduling, local SEO for medical practices"
              icon="Stethoscope"
            />
            <ProjectCategoryCard
              title="Education & Training"
              description="Course websites, enrollment marketing, institutional branding"
              icon="BookOpen"
            />
            <ProjectCategoryCard
              title="Retail & Shopping"
              description="E-commerce websites, product catalogs, social media management"
              icon="ShoppingBag"
            />
            <ProjectCategoryCard
              title="Real Estate"
              description="Property listings, virtual tours, lead generation websites"
              icon="MapPin"
            />
            <ProjectCategoryCard
              title="Professional Services"
              description="Portfolio websites, lead generation, business automation"
              icon="Briefcase"
            />
            <ProjectCategoryCard
              title="Startups & Small Business"
              description="Brand identity, MVP websites, growth marketing"
              icon="Server"
            />
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="py-24 px-6 bg-softBackground">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <span className="inline-block px-4 py-2 bg-white text-foxOrange text-sm font-manrope font-medium rounded-full mb-6">
              Pricing Packages
            </span>
            <h2 className="font-manrope font-bold text-4xl text-midnightNavy">
              Affordable Plans for Every Business
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <PricingCard
              name="Digital Starter"
              price="₹5,999"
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
            <PricingCard
              name="Business Growth"
              price="₹9,999"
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
            <PricingCard
              name="Growth Plus"
              price="₹17,999"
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
          <div className="mt-8 text-center">
            <p className="text-sm text-slateGrey mb-4">
              Website development pricing is one-time. Advertising spend and domain/hosting are billed separately.
            </p>
            <PricingCard
              name="Website Development"
              price="Starting"
              cycle="one-time"
              features={[
                "Landing page: Starting ₹9,999",
                "Business website: Starting ₹19,999",
                "Professional website: Starting ₹34,999",
                "E-commerce website: Starting ₹39,999",
              ]}
              ctaText="Request Custom Quote"
              ctaHref="#contact"
              isWebsite
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 bg-midnightNavy">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-manrope font-bold text-4xl text-warmWhite mb-4">
            Ready to Grow Your Business?
          </h2>
          <p className="font-inter text-lg text-slateGrey mb-8 max-w-2xl mx-auto">
            Let's discuss how Foxlune can help your business attract more customers and grow online. Get in touch for a free consultation.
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
      </section>

      {/* Footer */}
      <footer className="bg-midnightNavy border-t border-slateGrey/20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-2 md:col-span-1">
              <h4 className="font-manrope font-bold text-xl mb-4">Foxlune</h4>
              <p className="text-slateGrey text-sm leading-relaxed">
                Digital Thinking. Business Growing. Premium digital marketing and IT solutions for
                small businesses and startups in Kozhikode, Kerala and beyond.
              </p>
            </div>
            <div>
              <h5 className="font-manrope font-semibold text-sm mb-4">Services</h5>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link
                    href="/services/digital-marketing"
                    className="hover:text-foxOrange transition-colors"
                  >
                    Digital Marketing
                  </Link>
                </li>
                <li>
                  <Link
                    href="/services/web-development"
                    className="hover:text-foxOrange transition-colors"
                  >
                    Web Development
                  </Link>
                </li>
                <li>
                  <Link
                    href="/services/it-solutions"
                    className="hover:text-foxOrange transition-colors"
                  >
                    IT Solutions
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h5 className="font-manrope font-semibold text-sm mb-4">Company</h5>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/about" className="hover:text-foxOrange transition-colors">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/industries" className="hover:text-foxOrange transition-colors">
                    Industries
                  </Link>
                </li>
                <li>
                  <Link href="/portfolio" className="hover:text-foxOrange transition-colors">
                    Portfolio
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h5 className="font-manrope font-semibold text-sm mb-4">Contact</h5>
              <ul className="space-y-2 text-sm">
                <li>Kozhikode, Kerala, India</li>
                <li>Email: info@foxlune.example</li>
                <li>
                  <a
                    href="https://wa.me/919876543210"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foxOrange transition-colors"
                  >
                    WhatsApp: +91 98765 43210
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slateGrey/20 pt-8 flex flex-col md:flex-row justify-between align-center gap-4">
            <p className="text-sm">
              2024 Foxlune Digital Growth & Technology Agency. All rights reserved.
            </p>
            <div className="flex gap-3">
              <Link
                href="mailto:info@foxlune.example"
                className="text-sm hover:text-foxOrange transition-colors"
              >
                info@foxlune.example
              </Link>
              <Link
                href="https://wa.me/919876543210"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm hover:text-foxOrange transition-colors"
              >
                WhatsApp
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}

/* Project Category Card Component */
function ProjectCategoryCard({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: string;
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
      className="bg-warmWhite rounded-2xl p-6 text-center border border-foxOrange/10 hover:border-foxOrange/20 transition-colors"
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
    </div>
  );
}