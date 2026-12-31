import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-2 bg-foxOrange/10 text-foxOrange text-sm font-manrope font-medium rounded-full mb-6">
            About Foxlune
          </span>
          <h2 className="font-manrope font-bold text-4xl text-midnightNavy">
            We're Growth-Focused Digital Partners
          </h2>
        </div>

        {/* Company Introduction */}
        <div className="mb-12">
          <h3 className="font-manrope font-semibold text-2xl text-midnightNavy mb-4">
            Digital Growth for Every Business
          </h3>
          <p className="font-inter text-lg text-slateGrey leading-relaxed">
            Foxlune is an affordable digital marketing and IT services agency based in Kozhikode,
            Kerala, India. We help small businesses, startups, and established SMEs attract
            customers, build trust, and grow online through strategic digital solutions.
          </p>
          <p className="font-inter text-lg text-slateGrey leading-relaxed">
            Our team combines creative design with technology-driven strategies to deliver
            measurable results that support your business growth.
          </p>
        </div>

        {/* Mission & Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
          <div>
            <h4 className="font-manrope font-semibold text-2xl text-foxOrange mb-6">
              Our Mission
            </h4>
            <ul className="space-y-4 text-left text-sm">
              <li className="font-manrope flex items-start gap-3">
                <svg
                  width="16"
                  height="16"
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
                <span>
                  Empower businesses with affordable digital solutions that drive real growth
                </span>
              </li>
              <li className="font-manrope flex items-start gap-3">
                <svg
                  width="16"
                  height="16"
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
                <span>
                  Build long-term partnerships based on trust, transparency, and results
                </span>
              </li>
              <li className="font-manrope flex items-start gap-3">
                <svg
                  width="16"
                  height="16"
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
                <span>
                  Continuously innovate and adapt to the changing digital landscape
                </span>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-manrope font-semibold text-2xl text-foxOrange mb-6">
              Our Vision
            </h4>
            <p className="font-inter text-lg text-slateGrey leading-relaxed">
              To become Kerala's most trusted digital growth partner for small businesses and
              startups, helping them thrive in the digital age through innovative solutions
              and exceptional service.
            </p>
          </div>
        </div>

        {/* Core Values */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div
            className="bg-white rounded-2xl p-6 text-center border border-foxOrange/10 hover:border-foxOrange/20 transition-colors"
          >
            <div className="w-12 h-12 mx-auto mb-4 flex items-center justify-center rounded-lg bg-foxOrange/5">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--color-success)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 3 5 5 8 10z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </div>
            <h5 className="font-manrope font-semibold text-lg text-midnightNavy mb-2">
              Innovation
            </h5>
            <p className="text-sm text-slateGrey">
              We embrace new technologies and creative approaches to deliver outstanding results.
            </p>
          </div>
          <div
            className="bg-white rounded-2xl p-6 text-center border border-foxOrange/10 hover:border-foxOrange/20 transition-colors"
          >
            <div className="w-12 h-12 mx-auto mb-4 flex items-center justify-center rounded-lg bg-foxOrange/5">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--color-success)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
              </svg>
            </div>
            <h5 className="font-manrope font-semibold text-lg text-midnightNavy mb-2">
              Trustworthy
            </h5>
            <p className="text-sm text-slateGrey">
              We build lasting relationships through transparency and delivered promises.
            </p>
          </div>
          <div
            className="bg-white rounded-2xl p-6 text-center border border-foxOrange/10 hover:border-foxOrange/20 transition-colors"
          >
            <div className="w-12 h-12 mx-auto mb-4 flex items-center justify-center rounded-lg bg-foxOrange/5">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--color-success)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="4 7 4 4 3 4 3 7 4 7 4 1 6 1 6 6 6 6 1 9 1 9 14 1 14 1 14 6 6 6 6 9 1 9 1 14 1 18 1 18 6 6 6 6 9 1 9 1 4 4 7 4 7"></polyline>
                <line x1="1" y1="21" x2="3" y2="21"></line>
                <line x1="21" y1="21" x2="23" y2="21"></line>
              </svg>
            </div>
            <h5 className="font-manrope font-semibold text-lg text-midnightNavy mb-2">
              Approachable
            </h5>
            <p className="text-sm text-slateGrey">
              We make complex digital solutions simple and accessible for every business.
            </p>
          </div>
          <div
            className="bg-white rounded-2xl p-6 text-center border border-foxOrange/10 hover:border-foxOrange/20 transition-colors"
          >
            <div className="w-12 h-12 mx-auto mb-4 flex items-center justify-center rounded-lg bg-foxOrange/5">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--color-success)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14.7 6.3a1 1 0 0 1 1.4 1.4l-1.6 1.6a1 1 0 0 1-1.4 0L18.6 7.7a1 1 0 0 1 0 1.4z"></path>
                <path d="M8.3 15.3a1 1 0 0 1 1.4 1.4l-1.6 1.6a1 1 0 0 1-1.4 0L7 17.1a1 1 0 0 1 0-1.4l1.6-1.6a1 1 0 0 1 1.4 0z"></path>
                <path d="M1.8 9.3a1 1 0 0 1 1.4 1.4l1.6 1.6a1 1 0 0 1 0 1.4l-1.6-1.6a1 1 0 0 1-1.4 0z"></path>
                <path d="M20.3 15.3a1 1 0 0 1 1.4 1.4l1.6 1.6a1 1 0 0 1 0 1.4l-1.6-1.6a1 1 0 0 1-1.4 0l-1.6 1.6a1 1 0 0 1 0 1.4z"></path>
                <circle cx="12" cy="12" r="10"></circle>
              </svg>
            </div>
            <h5 className="font-manrope font-semibold text-lg text-midnightNavy mb-2">
              Results-Driven
            </h5>
            <p className="text-sm text-slateGrey">
              We focus on delivering measurable business growth, not just vanity metrics.
            </p>
          </div>
        </div>

        {/* Our Working Process */}
        <div className="bg-midnightNavy rounded-2xl p-6 mb-12">
          <h4 className="font-manrope font-semibold text-2xl text-warmWhite mb-6">
            Our Working Process
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-lg text-center">
              <div className="w-10 h-10 mx-auto mb-3 bg-foxOrange rounded-full flex items-center justify-center">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--color-midnightNavy)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="12" y1="1" x2="12" y2="23"></line>
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 1 12 13 19 21 19 13 12 1"></polyline>
                </svg>
              </div>
              <h5 className="font-manrope font-medium text-sm text-midnightNavy">1. Discover</h5>
              <p className="text-xs text-slateGrey">
                We understand your business goals and challenges
              </p>
            </div>
            <div className="bg-white p-4 rounded-lg text-center">
              <div className="w-10 h-10 mx-auto mb-3 bg-foxOrange rounded-full flex items-center justify-center">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--color-midnightNavy)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
              <h5 className="font-manrope font-medium text-sm text-midnightNavy">2. Plan</h5>
              <p className="text-xs text-slateGrey">
                We strategize the best approach for your unique needs
              </p>
            </div>
            <div className="bg-white p-4 rounded-lg text-center">
              <div className="w-10 h-10 mx-auto mb-3 bg-foxOrange rounded-full flex items-center justify-center">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--color-midnightNavy)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="3" y1="9" x2="21" y2="9"></line>
                  <line x1="9" y1="21" x2="9" y2="9"></line>
                </svg>
              </div>
              <h5 className="font-manrope font-medium text-sm text-midnightNavy">3. Create</h5>
              <p className="text-xs text-slateGrey">
                Our team designs and develops your digital solution
              </p>
            </div>
            <div className="bg-white p-4 rounded-lg text-center">
              <div className="w-10 h-10 mx-auto mb-3 bg-foxOrange rounded-full flex items-center justify-center">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--color-midnightNavy)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="2" y1="4" x2="22" y2="4"></line>
                  <line x1="2" y1="20" x2="22" y2="20"></line>
                  <line x1="12" y1="12" x2="22"></line>
                </svg>
              </div>
              <h5 className="font-manrope font-medium text-sm text-midnightNavy">4. Launch</h5>
              <p className="text-xs text-slateGrey">
                We deploy and optimize your digital presence
              </p>
            </div>
          </div>
        </div>

        {/* Why Work With Us */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="font-manrope font-semibold text-2xl text-midnightNavy mb-6">
              Businesses That Work With Foxlune Grow Faster
            </h3>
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
                <span>
                  No long-term contracts — month-to-month flexibility
                </span>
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
                <span>
                  Dedicated account manager for consistent communication
                </span>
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
                <span>
                  Data-driven strategies that deliver ROI
                </span>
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
                <span>
                  Free, no-obligation consultation for every new client
                </span>
              </li>
            </ul>
          </div>
          <Image
            src="/placeholder-team.svg"
            alt="Foxlune team"
            width={400}
            height={400}
            className="rounded-2xl object-cover border border-white/10"
          />
        </div>
      </div>
    </main>
  );
}