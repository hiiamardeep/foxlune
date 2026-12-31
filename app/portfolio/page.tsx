import Link from "next/link";

export default function PortfolioPage() {
  return (
    <main className="pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-2 bg-foxOrange/10 text-foxOrange text-sm font-manrope font-medium rounded-full mb-6">
            Portfolio
          </span>
          <h2 className="font-manrope font-bold text-4xl text-midnightNavy">
            Selected Projects & Case Studies
          </h2>
        </div>

        {/* Project Categories */}
        <div className="mb-12">
          <div className="flex gap-2 justify-center">
            <ProjectCategoryTag
              active
              category="All"
            />
            <ProjectCategoryTag
              category="Digital Marketing"
            />
            <ProjectCategoryTag
              category="Web Development"
            />
            <ProjectCategoryTag
              category="IT Solutions"
            />
          </div>
        </div>

        {/* Project Gallery */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Project Card 1 */}
          <ProjectCard
            title="Restaurant Website Redesign"
            category="Web Development"
            description="Modern website for a local restaurant with online menu and reservation system"
            technology="React, Node.js, MongoDB"
            outcome="30% increase in online reservations, improved brand visibility"
          />
          {/* Project Card 2 */}
          <ProjectCard
            title="Instagram Campaign for Retail Store"
            category="Digital Marketing"
            description="3-month Instagram marketing campaign with content creation and paid advertising"
            technology="Instagram Ads, Canva, Meta Business Suite"
            outcome="200% increase in followers, 50% increase in foot traffic"
          />
          {/* Project Card 3 */}
          <ProjectCard
            title="Doctor Clinic Branding & Website"
            category="Healthcare"
            description="Complete brand identity and website for a new clinic in Kozhikode"
            technology="WordPress, Elementor, Local SEO"
            outcome="15 new patient inquiries per month, improved local search ranking"
          />
          {/* Project Card 4 */}
          <ProjectCard
            title="E-Commerce Store for Boutique"
            category="E-Commerce"
            description="Online store with product catalog, payment integration, and order tracking"
            technology="Shopify, PayU integration, SEO"
            outcome="₹2.5 lakhs revenue in first 3 months, 3x return on ad spend"
          />
          {/* Project Card 5 */}
          <ProjectCard
            title="Educational Institute Marketing"
            category="Education"
            description="Social media management and admissions campaign for a coaching institute"
            technology="Facebook Ads, Canva, Google Analytics"
            outcome="40% increase in admissions, reduced cost-per-lead by 50%"
          />
          {/* Project Card 6 */}
          <ProjectCard
            title="Real Estate Property Listing Portal"
            category="Real Estate"
            description="Property listing website with search filters and contact forms"
            technology="Next.js, PostgreSQL, AWS S3"
            outcome="50+ property inquiries per week, improved lead quality"
          />
        </div>

        {/* View All Projects */}
        <div className="mt-12 text-center">
          <Link
            href="/portfolio/all"
            className="font-manrope font-medium text-foxOrange bg-warmWhite px-6 py-3 rounded-full border border-foxOrange/20 hover:border-foxOrange transition-colors"
          >
            View All Projects
          </Link>
        </div>
      </div>
    </main>
  );
}

/* Project Card Component */
function ProjectCard({
  title,
  category,
  description,
  technology,
  outcome,
}: {
  title: string;
  category: string;
  description: string;
  technology: string;
  outcome: string;
}) {
  return (
    <div
      className="bg-white rounded-2xl overflow-hidden hover:shadow-lg hover:transition-shadow duration-300 transform hover:translate-y-[-4]"
    >
      <div className="relative h-48 w-full bg-slateGrey/10 overflow-hidden">
        <Image
          src="/placeholder-project.svg"
          alt={title}
          width={800}
          height={400}
          className="w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 bg-black/30 flex items-center justify-center"
        >
          <span className="text-white text-sm font-medium px-3 py-1 rounded">
            {category}
          </span>
        </div>
      </div>
      <div className="p-5">
        <h3 className="font-manrope font-semibold text-lg text-midnightNavy mb-2">
          {title}
        </h3>
        <p className="text-sm text-slateGrey line-clamp-2 mb-4">
          {description}
        </p>
        <div className="flex flex-col sm:flex-row gap-2 text-xs text-foxOrange">
          <span>{technology}</span>
        </div>
        <div className="mt-3 pt-3 border-t border-foxOrange/10">
          <p className="font-manrope font-medium text-sm text-foxOrange">
            {outcome}
          </p>
        </div>
      </div>
    </div>
  );
}

/* Project Category Tag */
function ProjectCategoryTag({
  active,
  category,
}: {
  active?: boolean;
  category: string;
}) {
  const baseClassName =
    "font-manrope text-sm px-4 py-2 rounded-full border transition-colors";
  const activeClassName = "bg-foxOrange text-warmWhite";
  const inactiveClassName = "text-slateGrey border-slateGrey/20 hover:text-foxOrange hover:border-foxOrange";

  const className = active ? activeClassName : inactiveClassName;

  return <button className={baseClassName + " " + className}>{category}</button>;
}