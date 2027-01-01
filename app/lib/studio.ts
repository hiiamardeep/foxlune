export type Offering = {
  slug: string;
  name: string;
  project: Project["slug"];
  benefit: string;
  includes: string[];
  timing: string;
};

export type Service = {
  slug: string;
  name: string;
  art: string;
  intro: string;
  heading: string;
  body: string;
  price: string;
  timing: string;
  faq: [string, string][];
  offerings: Offering[];
};

function offer(
  name: string,
  project: Project["slug"],
  benefit: string,
  timing: string,
  ...includes: string[]
): Offering {
  return {
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    name,
    project,
    benefit,
    timing,
    includes,
  };
}

export const services: Service[] = [
  {
    slug: "digital-marketing",
    name: "Digital Marketing",
    art: "signal",
    intro: "Reach the right people through local search, social content and paid campaigns.",
    heading: "Get found by your next customer.",
    body: "Think about the last time someone asked for a recommendation in your neighbourhood. We help you show up in that search and give people a reason to get in touch.",
    price: "From ₹5,999 / month",
    timing: "Monthly campaigns",
    offerings: [
      offer(
        "Social Media Management",
        "aara",
        "Keep your feed consistent while you run the business.",
        "Monthly",
        "A calendar built around your offers",
        "Captions, scheduled posts and community replies",
        "Monthly performance review",
      ),
      offer(
        "Instagram & Facebook Marketing",
        "aara",
        "Give followers a reason to visit, message or book.",
        "Monthly",
        "Profile and audience review",
        "Reel and carousel concepts",
        "Publishing and engagement plan",
      ),
      offer(
        "Meta Advertising",
        "aara",
        "Put a specific offer in front of likely buyers on Instagram and Facebook.",
        "1–2 weeks to launch",
        "Audience setup",
        "Ad copy and creative variations",
        "Enquiry tracking and campaign adjustments",
      ),
      offer(
        "Google Advertising",
        "canvas",
        "Reach people already searching for a service like yours.",
        "1–2 weeks to launch",
        "Local keyword and budget plan",
        "Search and display ads",
        "Conversion tracking and search term reviews",
      ),
      offer(
        "Search Engine Optimisation",
        "canvas",
        "Help search engines understand your website and match it to relevant searches.",
        "Monthly",
        "Technical and content audit",
        "On-page improvements and link strategy",
        "Organic traffic and search reports",
      ),
      offer(
        "Local SEO",
        "pepper-tide",
        "Make your business easier to find in nearby searches.",
        "Monthly",
        "Neighbourhood keyword research",
        "Local listing improvements",
        "Location pages and map visibility reviews",
      ),
      offer(
        "Google Business Profile Optimisation",
        "mira",
        "Show the right information when customers look you up on Maps.",
        "3–5 working days",
        "Listing and category review",
        "Hours, services and photo updates",
        "Guidance for responding to reviews",
      ),
      offer(
        "Content Strategy",
        "aara",
        "Plan useful content around the questions people ask before buying.",
        "1–2 weeks",
        "Customer questions and content themes",
        "Channel recommendations",
        "Editorial calendar and creative briefs",
      ),
      offer(
        "Lead Generation",
        "canvas",
        "Move people from an ad or a search result into a conversation.",
        "2–3 weeks to launch",
        "Offer and landing page plan",
        "Lead capture forms and routing",
        "Source and enquiry quality reporting",
      ),
      offer(
        "Marketing Analytics",
        "canvas",
        "See which channels bring enquiries and where potential buyers leave.",
        "1–2 weeks",
        "Measurement plan",
        "Analytics and conversion events",
        "Reporting dashboard and walkthrough",
      ),
    ],
    faq: [
      [
        "Is ad spend included?",
        "No. We agree a separate media budget with you before an ad goes live. You pay the advertising platform directly.",
      ],
      [
        "Can I start with a single channel?",
        "Yes. Tell us where your customers find you today and we can quote for one channel or a focused campaign.",
      ],
      [
        "What will I see in a report?",
        "We review reach, visits and actions such as enquiries or bookings where tracking is available. You’ll see what we recommend changing next.",
      ],
    ],
  },
  {
    slug: "web-development",
    name: "Web Development",
    art: "code",
    intro: "Give visitors a clear route from the first click to a booking, purchase or enquiry.",
    heading: "Make the next click easy.",
    body: "We design and build websites around what your customers came to do. A diner can find tonight’s menu, a shopper can check out on their phone and a new client can ask for a quote.",
    price: "From ₹9,999",
    timing: "1–8 weeks by scope",
    offerings: [
      offer(
        "Business Websites",
        "mira",
        "Help prospects understand your services and contact the right person.",
        "2–4 weeks",
        "Page structure and responsive design",
        "Service pages and enquiry form",
        "Launch checks and handover",
      ),
      offer(
        "Landing Pages",
        "canvas",
        "Give one offer a dedicated destination with one clear action.",
        "1–2 weeks",
        "Offer and messaging outline",
        "Responsive page design and build",
        "Lead form and conversion tracking setup",
      ),
      offer(
        "E-Commerce Websites",
        "fold",
        "Let shoppers find products, compare options and complete an order on their phone.",
        "4–8 weeks",
        "Product catalogue and inventory setup",
        "Cart, checkout and payment integration",
        "Order management walkthrough",
      ),
      offer(
        "Custom Web Applications",
        "fold",
        "Give staff and customers a shared place to manage a specific task.",
        "Scoped after discovery",
        "User flows and prototype",
        "Role-based screens and database",
        "Testing and deployment",
      ),
      offer(
        "Website Redesign",
        "pepper-tide",
        "Keep familiar content while making the site easier to use.",
        "3–6 weeks",
        "Content and navigation review",
        "New layouts and development",
        "URL redirects and launch checklist",
      ),
      offer(
        "Website Maintenance",
        "mira",
        "Keep key pages and forms working as your business changes.",
        "Monthly",
        "Software and content updates",
        "Form and link checks",
        "Maintenance summary",
      ),
      offer(
        "Performance Optimisation",
        "pepper-tide",
        "Make slow pages feel faster on everyday phones and networks.",
        "1–2 weeks",
        "Speed and loading audit",
        "Image, code and caching improvements",
        "Before and after measurements",
      ),
    ],
    faq: [
      [
        "Do I need to have content ready?",
        "Bring any existing copy, photos and brand files. We’ll identify gaps and include any writing or photography work in the estimate before starting.",
      ],
      [
        "Are hosting and a domain included?",
        "Hosting and domain registration are separate. We can work with your existing provider or help you select one.",
      ],
      [
        "Can I edit my site after launch?",
        "If you need to make regular updates, ask for a content editor in the brief. We’ll include it in the scope and walk you through the controls.",
      ],
    ],
  },
  {
    slug: "mobile-app-development",
    name: "Mobile App Development",
    art: "mobile",
    intro: "Build a Flutter app for Android and iOS, from a working prototype to store submission.",
    heading: "One Flutter app for Android and iOS.",
    body: "Let customers book a slot, track an order or come back for their next visit. Our Kozhikode team designs the key screens, builds a shared Flutter codebase and tests it on both platforms.",
    price: "Custom quote",
    timing: "Based on scope",
    offerings: [
      offer(
        "Flutter App Development",
        "courtly",
        "Give customers a fast way to book, order or manage an account on their phone.",
        "Scoped after discovery",
        "Android and iOS apps built in Flutter and Dart",
        "Sign-in, account screens and the agreed customer journey",
        "API integration and device testing",
        "Source code and setup documentation",
      ),
      offer(
        "App Design and Prototyping",
        "courtly",
        "Try the most important customer journey before investing in a full build.",
        "Based on screen count",
        "Map the steps for a first-time user",
        "Clickable prototype of the main screens",
        "Loading, empty and error states",
        "Feedback review and design handover",
      ),
      offer(
        "Mobile API Integration",
        "courtly",
        "Connect your app to live availability, orders and customer records.",
        "Based on existing APIs",
        "Review of existing endpoints and data access",
        "Signed-in requests and error recovery",
        "Synchronisation and offline behaviour testing",
      ),
      offer(
        "App Launch and Maintenance",
        "courtly",
        "Get ready for store review and keep releases running as devices change.",
        "Per release or ongoing",
        "Android and iOS release builds",
        "Store listing and submission assistance",
        "Crash review, compatibility checks and agreed fixes",
      ),
    ],
    faq: [
      [
        "Can we start with Android only?",
        "Yes. We can plan an Android release first and reuse the Flutter codebase for iOS when you’re ready. We test each platform separately.",
      ],
      [
        "Can the app use my existing website data?",
        "If your website has an API, we’ll check which features it supports. We’ll list any new backend work separately in the quote.",
      ],
      [
        "Who owns the store accounts?",
        "Use your own developer accounts so your business controls releases. We can prepare the builds and help with submission. Store fees and approval timelines are separate from development.",
      ],
    ],
  },
  {
    slug: "it-solutions",
    name: "IT Solutions",
    art: "stack",
    intro: "Connect the tools your team uses and automate the work that slows you down.",
    heading: "Less time copying data.",
    body: "Show us one task your team repeats every day. We’ll map the steps, connect the systems involved and build a workflow your team can check and control.",
    price: "Custom quote",
    timing: "After a workflow review",
    offerings: [
      offer(
        "Business Automation",
        "nila",
        "Take repeat data entry and reminders off the team’s daily list.",
        "2–4 weeks",
        "Process map",
        "Triggers, rules and notifications",
        "Exception handling and team training",
      ),
      offer(
        "WhatsApp Integrations",
        "nila",
        "Put customer updates into the WhatsApp conversations they have opted into.",
        "2–4 weeks plus approvals",
        "Business API setup",
        "Message templates and opt-in flow",
        "Routing and delivery checks",
      ),
      offer(
        "CRM Integration",
        "nila",
        "Give every new lead a record, an owner and a next step.",
        "2–4 weeks",
        "Field mapping and duplicate rules",
        "Website-to-CRM connection",
        "Follow-up tasks and pipeline views",
      ),
      offer(
        "Business Workflow Solutions",
        "fold",
        "Help work move between teams without losing context.",
        "3–6 weeks",
        "Bottleneck review",
        "Assignment and approval steps",
        "Status dashboard and documentation",
      ),
      offer(
        "Custom Software Solutions",
        "fold",
        "Build a tool around the way your business actually operates.",
        "Scoped after discovery",
        "Requirements and prototype",
        "Tailored software and access roles",
        "Pilot, training and launch plan",
      ),
      offer(
        "API Integrations",
        "fold",
        "Keep records in sync across your website and business tools.",
        "2–6 weeks",
        "API compatibility review",
        "Data mapping, validation and sync",
        "Error reporting and handover notes",
      ),
    ],
    faq: [
      [
        "How do you price an integration?",
        "We check the systems, available APIs, volume of data and rules for handling exceptions. The written quote separates our work from third-party charges.",
      ],
      [
        "Can you use our current software?",
        "Often, yes. Share the names of your tools with us. We’ll check what connections they support before proposing a change.",
      ],
      [
        "How will our team learn the new workflow?",
        "We test a typical task with your team, explain how to handle exceptions and provide a handover guide.",
      ],
    ],
  },
];

export const marketingPlans = [
  {
    name: "Digital Starter",
    price: "5,999",
    features: [
      "8 social media creatives",
      "Captions and content planning",
      "Social media scheduling",
      "Google Business Profile optimisation",
      "Monthly performance report",
    ],
  },
  {
    name: "Business Growth",
    price: "9,999",
    features: [
      "12 social media creatives",
      "4 short-form video edits",
      "Social media management",
      "Local SEO optimisation",
      "Google Business Profile management",
      "One campaign setup",
      "Monthly performance report",
    ],
  },
  {
    name: "Growth Plus",
    price: "17,999",
    features: [
      "16 social media creatives",
      "6 short-form video edits",
      "Advanced social media management",
      "SEO activities",
      "Meta Ads management",
      "Landing page monitoring",
      "Lead tracking",
      "Monthly strategy report",
    ],
  },
];
export const websites = [
  { name: "Landing Page", price: "9,999", timing: "1–2 weeks" },
  { name: "Business Website", price: "19,999", timing: "2–4 weeks" },
  { name: "Professional Website", price: "34,999", timing: "3–6 weeks" },
  { name: "E-Commerce Website", price: "39,999", timing: "4–8 weeks" },
];

export const work: Project[] = [
  {
    slug: "pepper-tide",
    name: "Pepper & Tide",
    type: "Restaurant website",
    service: "web-development",
    art: "tide",
    task: "Make it easy to choose a dish and reserve a table from a phone.",
    idea: "For this coastal restaurant concept, we put the seasonal menu and reservations on the first screen. Guests can browse dishes by preference, check the location and request a table without downloading a PDF.",
    details: ["Filterable mobile menu", "Party size and date selection", "Directions and opening hours"],
    measure: "Compare menu views with completed reservation requests.",
  },
  {
    slug: "aara",
    name: "Aara Studio",
    type: "Collection launch",
    service: "digital-marketing",
    art: "aara",
    task: "Introduce a linen collection to local shoppers and turn interest into fitting appointments.",
    idea: "The campaign pairs a short editorial film with close-up fabric stories. Each social post leads to a collection preview where shoppers can request a fitting in the boutique.",
    details: [
      "Campaign art direction",
      "Instagram carousel and reel concepts",
      "Appointment enquiry tracking",
    ],
    measure: "Track fitting requests by post and campaign.",
  },
  {
    slug: "nila",
    name: "Nila Estates",
    type: "Property enquiry system",
    service: "it-solutions",
    art: "nila",
    task: "Give agents a complete picture of every viewing request.",
    idea: "A visitor picks a property and a viewing window. The proposed workflow matches the enquiry to an agent, checks for an existing contact and brings each follow-up into a single pipeline.",
    details: ["Property enquiry form", "CRM assignment rules", "Viewing reminders and pipeline reports"],
    measure: "Review response times and the proportion of requests that become viewings.",
  },
  {
    slug: "canvas",
    name: "Canvas Academy",
    type: "Admissions campaign",
    service: "digital-marketing",
    art: "canvas",
    task: "Help prospective students find the right course before they call admissions.",
    idea: "Each search ad leads to a course-specific preview with class times and portfolio examples. A short form lets students request a call about the course they are viewing.",
    details: ["Course search campaigns", "Landing page content", "Programme-level enquiry reports"],
    measure: "Compare the cost of qualified enquiries across courses.",
  },
  {
    slug: "mira",
    name: "Mira Clinic",
    type: "Appointment website",
    service: "web-development",
    art: "mira",
    task: "Help a first-time visitor find the right clinic hours and request an appointment.",
    idea: "A simple mobile layout groups practitioners by department, shows availability alongside each profile and routes appointment requests to reception. The request form asks only for contact and scheduling details.",
    details: ["Department directory", "Appointment request flow", "Maps and opening times"],
    measure: "Check whether visitors can find a department and submit a request without calling.",
  },
  {
    slug: "courtly",
    name: "Courtly",
    type: "Flutter booking app",
    service: "mobile-app-development",
    art: "courtly",
    task: "Let players find a free badminton court and book it from a phone between games.",
    idea: "The first screen opens on available courts for tonight. Players can switch days, choose a time and check the full price before reserving. A final availability check catches competing requests and suggests nearby times if a slot has just gone.",
    details: [
      "Shared Flutter screens for Android and iOS",
      "Live court availability and booking confirmation",
      "Upcoming games and cancellation flow",
    ],
    measure: "Compare completed reservations with booking starts and review failed attempts by time slot.",
  },
  {
    slug: "fold",
    name: "Fold",
    type: "Retail operations dashboard",
    service: "it-solutions",
    art: "fold",
    task: "Give a boutique team one place to see which orders need attention.",
    idea: "The concept pairs online orders with stock records. A daily view highlights fulfilment issues and gives each exception a clear owner, so two people don’t process the same order.",
    details: ["Inventory connection", "Order status dashboard", "Low stock and fulfilment alerts"],
    measure: "Compare the time spent reconciling orders with the time spent resolving exceptions.",
  },
];

export type Project = {
  slug: string;
  name: string;
  type: string;
  service: string;
  art: string;
  task: string;
  idea: string;
  details: string[];
  measure: string;
  concept?: boolean;
  visible?: boolean;
};

export const industries = [
  [
    "Restaurants & hospitality",
    "Let diners check today’s menu, reserve a table or order directly.",
    "pepper-tide",
  ],
  ["Healthcare & clinics", "Make departments, clinic hours and appointment requests easy to find.", "mira"],
  [
    "Education & training",
    "Match prospective students to courses and route enquiries to admissions.",
    "canvas",
  ],
  ["Retail & shopping", "Bring product discovery, checkout and stock updates together.", "fold"],
  ["Real estate", "Turn listing views into scheduled visits, with a follow-up plan for each lead.", "nila"],
  ["Professional services", "Explain your expertise with a portfolio and capture consultation requests.", ""],
  [
    "Startups & small businesses",
    "Test an offer with a focused landing page and a measurable launch campaign.",
    "",
  ],
];

export function quote(service: string, detail?: string) {
  const query = new URLSearchParams({ service });
  if (detail) query.set("interest", detail);
  return "/contact?" + query;
}
