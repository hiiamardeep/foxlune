import Link from "next/link";

export default function ServicesPage() {
  return (
    <main className="pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-2 bg-foxOrange/10 text-foxOrange text-sm font-manrope font-medium rounded-full mb-6">
            Our Services
          </span>
          <h2 className="font-manrope font-bold text-4xl text-midnightNavy">
            Comprehensive Digital Growth Solutions
          </h2>
        </div>

        {/* Services Tabs */}
        <div className="mb-16">
          <div className="flex gap-4 justify-center">
            <TabButton
              active
              title="Digital Marketing"
              href="#digital-marketing"
            />
            <TabButton
              title="Web Development"
              href="#web-development"
            />
            <TabButton
              title="IT Solutions"
              href="#it-solutions"
            />
          </div>
        </div>

        {/* Digital Marketing Section */}
        <section id="digital-marketing" className="mb-24">
          <div className="bg-white rounded-2xl p-8 mb-12">
            <h3 className="font-manrope font-bold text-3xl text-midnightNavy mb-6">
              Digital Marketing
            </h3>
            <p className="font-inter text-lg text-slateGrey leading-relaxed mb-8">
              Foxlune's digital marketing services help businesses attract more customers,
              build brand awareness, and grow revenue through strategic online campaigns.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <ServiceAccordianItem
                title="Social Media Management"
                description="Daily posting, community engagement, and audience growth across platforms"
              />
              <ServiceAccordianItem
                title="Instagram & Facebook Marketing"
                description="Targeted campaigns and content strategies for maximum reach and engagement"
              />
              <ServiceAccordianItem
                title="Meta Advertising"
                description="Facebook and Instagram ad campaigns optimized for conversions"
              />
              <ServiceAccordianItem
                title="Google Advertising"
                description="Google Search and Display ads that capture intent and drive traffic"
              />
              <ServiceAccordianItem
                title="Search Engine Optimisation"
                description="On-page and off-page SEO to improve organic search rankings"
              />
              <ServiceAccordianItem
                title="Local SEO"
                description="Optimize for local search and Google Map visibility"
              />
              <ServiceAccordianItem
                title="Google Business Profile Optimisation"
                description="Complete profile setup and management for better local discovery"
              />
              <ServiceAccordianItem
                title="Content Strategy"
                description="Content planning, creation, and distribution that resonates with your audience"
              />
              <ServiceAccordianItem
                title="Lead Generation"
                description="Targeted campaigns to capture high-quality leads for your business"
              />
              <ServiceAccordianItem
                title="Marketing Analytics"
                description="Performance tracking and data-driven optimizations for continuous improvement"
              />
            </div>
          </div>
          <div className="text-right">
            <Link
              href="#contact"
              className="font-manrope font-medium text-foxOrange bg-warmWhite px-6 py-3 rounded-full border border-foxOrange/20 hover:border-foxOrange transition-colors"
            >
              Get a Free Quotation
            </Link>
          </div>
        </section>

        {/* Web Development Section */}
        <section id="web-development" className="mb-24">
          <div className="bg-white rounded-2xl p-8 mb-12">
            <h3 className="font-manrope font-bold text-3xl text-midnightNavy mb-6">
              Web Development
            </h3>
            <p className="font-inter text-lg text-slateGrey leading-relaxed mb-8">
              We build professional websites and web applications that are fast, responsive,
              and designed to convert visitors into customers.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <ServiceAccordianItem
                title="Business Websites"
                description="Professional online presence for established businesses"
              />
              <ServiceAccordianItem
                title="Landing Pages"
                description="High-conversion pages for marketing campaigns and special offers"
              />
              <ServiceAccordianItem
                title="E-Commerce Websites"
                description="Online stores with payment integration and inventory management"
              />
              <ServiceAccordianItem
                title="Custom Web Applications"
                description="Tailored software solutions for unique business requirements"
              />
              <ServiceAccordianItem
                title="Website Redesign"
                description="Modernize your existing website with improved design and functionality"
              />
              <ServiceAccordianItem
                title="Website Maintenance"
                description="Regular updates, security patches, and content management"
              />
              <ServiceAccordianItem
                title="Performance Optimisation"
                description="Speed improvements and technical enhancements for better user experience"
              />
            </div>
          </div>
          <div className="text-right">
            <Link
              href="#contact"
              className="font-manrope font-medium text-foxOrange bg-warmWhite px-6 py-3 rounded-full border border-foxOrange/20 hover:border-foxOrange transition-colors"
            >
              Get a Free Quotation
            </Link>
          </div>
        </section>

        {/* IT Solutions Section */}
        <section id="it-solutions" className="mb-24">
          <div className="bg-white rounded-2xl p-8 mb-12">
            <h3 className="font-manrope font-bold text-3xl text-midnightNavy mb-6">
              IT Solutions
            </h3>
            <p className="font-inter text-lg text-slateGrey leading-relaxed mb-8">
              We provide business automation, integrations, and custom software solutions
              that streamline operations and improve efficiency.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <ServiceAccordianItem
                title="Business Automation"
                description="Automate repetitive tasks and workflows to save time and reduce errors"
              />
              <ServiceAccordianItem
                title="WhatsApp Integrations"
                description="Customer communication and support through WhatsApp Business API"
              />
              <ServiceAccordianItem
                title="CRM Integration"
                description="Connect customer relationship management tools with your website and apps"
              />
              <ServiceAccordianItem
                title="Business Workflow Solutions"
                description="Custom processes that eliminate bottlenecks and improve productivity"
              />
              <ServiceAccordianItem
                title="Custom Software Solutions"
                description="Bespoke software designed around your business processes"
              />
              <ServiceAccordianItem
                title="API Integrations"
                description="Connect different software systems for seamless data flow"
              />
            </div>
          </div>
          <div className="text-right">
            <Link
              href="#contact"
              className="font-manrope font-medium text-foxOrange bg-warmWhite px-6 py-3 rounded-full border border-foxOrange/20 hover:border-foxOrange transition-colors"
            >
              Get a Free Quotation
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

/* Tab Button Component */
function TabButton({
  active,
  title,
  href,
}: {
  active?: boolean;
  title: string;
  href?: string;
}) {
  const baseClassName = "font-manrope text-sm px-4 py-2 rounded-full border transition-colors";
  const activeClassName = "bg-foxOrange text-warmWhite";
  const inactiveClassName = "text-slateGrey border-slateGrey/20 hover:text-foxOrange hover:border-foxOrange";

  const className = active ? activeClassName : inactiveClassName;

  return (
    <button
      className={baseClassName + " " + className}
    >
      {title}
    </button>
  );
}

/* Service Accordion Item */
function ServiceAccordianItem({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="group bg-slateGrey/5 rounded-lg p-4 mb-2 hover:bg-white transition-colors">
      <h4 className="font-manrope font-medium text-sm text-warmWhite">
        {title}
      </h4>
      <p className="text-xs text-slateGrey/60 line-through group-hover:line-through group-hover:text-slateGrey/90 transition-colors">
        {description || "See details below"}
      </p>
    </div>
  );
}