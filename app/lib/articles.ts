import { websites } from "./studio";

export const articles = [
  {
    slug: "local-marketing-kozhikode",
    topic: "Local marketing",
    service: "digital-marketing",
    offering: "local-seo",
    image: "cafe",
    alt: "A scooter outside a corner café on the Kozhikode coast",
    title: "Can customers find your business in Kozhikode?",
    description:
      "Walk through a local search from a customer’s phone. Check your listing, directions and booking page before spending on ads.",
    published: "2026-12-31",
    lead: "Imagine a couple looking for a café near Kozhikode Beach on a rainy Saturday. One wants to know if there’s covered seating. The other is already looking for parking. A photo of your coffee answers neither question.",
    sections: [
      {
        title: "Start with the question at the counter",
        paragraphs: [
          "Ask the person who answers your calls to write down the next ten questions. Keep the words customers actually use. “Can six of us sit together after 7?” tells you more about a group’s decision than a list of broad keywords.",
          "Pick the three questions that come up most often. For our café, a useful first screen might show an evening photo of the covered terrace, today’s opening hours and a button to reserve a table. A clinic might lead with departments, consultation times and a way to request a slot.",
        ],
      },
      {
        title: "Walk the route from search to arrival",
        paragraphs: [
          "Hand your phone to someone who hasn’t visited. Ask them to search for the type of business and the neighbourhood. Then give them your business name and ask them to plan a visit. Watch where they pause.",
          "Compare the map pin with the actual entrance. Check the phone number on your Google Business Profile against the one on your website. If a driver needs to turn before a landmark, write that down. Add a recent street-level photo so a first-time visitor knows which door to use.",
        ],
      },
      {
        title: "Give each visit a clear next step",
        paragraphs: [
          "Open the link on your listing with mobile data. If it promises a menu, the first useful thing on the page should be the menu. If it promises a booking, try making one. Check the response on the staff side too.",
          "For a week, keep a simple tally of calls for directions, reservation requests and confirmed visits. If calls for directions fall while visits stay steady, the new information may be saving time at the counter. Before drawing a conclusion, compare similar weekdays and check for holidays or special events.",
        ],
      },
    ],
    takeaway:
      "Ask someone unfamiliar with your shop to find the entrance, confirm the hours and book a visit. Fix the first place they get stuck.",
    link: "Explore local SEO",
  },
  {
    slug: "website-cost-kerala",
    topic: "Web development",
    service: "web-development",
    offering: "business-websites",
    image: "blueprint",
    alt: "A laptop, pencil and website plans on a blue drafting table",
    title: "How much should you budget for a website in Kerala?",
    description:
      "Compare Foxlune’s starting prices for a landing page, business website and online store, with practical questions to ask before choosing a quote.",
    published: "2026-12-31",
    lead: "A bakery that takes cake orders by phone and a bakery that ships gift boxes across Kerala can have the same number of products. Their websites need different budgets. The deciding question is what happens after a customer chooses a product.",
    sections: [
      {
        title: "Choose the smallest useful launch",
        paragraphs: [
          "For a weekend cake workshop, one page can hold the date, venue, price, photos and a registration form. A customer ordering a custom cake needs examples, sizes, delivery areas and a way to describe the occasion. Those details usually deserve a business website with separate pages.",
          "Selling boxed sweets online adds stock, delivery rules, payments and an order confirmation that staff can act on. Ask your developer to demonstrate a complete order, including what happens when an item is out of stock.",
        ],
      },
      {
        title: "Compare starting prices on the same basis",
        paragraphs: [
          "Here are Foxlune’s starting prices for one-time projects. The time ranges are estimates. Domain registration and hosting are separate.",
          ...websites.map(
            (p) => p.name + " starts at ₹" + p.price + " and typically takes " + p.timing + ".",
          ),
        ],
      },
      {
        title: "Account for work outside the build",
        paragraphs: [
          "Make two columns for launch costs and recurring costs. Put design, writing, product photography and catalogue entry in the first. Put hosting, domain renewal, software subscriptions and support in the second. Ask who owns each account and how you will get access.",
          "If you need English and Malayalam pages, specify who will translate and check the copy. If the menu changes every Friday, ask for a walkthrough of updating a price on your phone. A five-minute demonstration can settle a question that a long feature list leaves open.",
        ],
      },
    ],
    takeaway:
      "Send each studio the same sample order, an estimate of the number of products and a list of content you already have. Ask for a launch total and a separate annual cost.",
    link: "Compare website packages",
  },
  {
    slug: "enquiry-follow-up-workflow",
    topic: "Business automation",
    service: "it-solutions",
    offering: "crm-integration",
    image: "flight",
    alt: "A paper plane looping over the Western Ghats at sunset",
    title: "A simple follow-up routine for a small team",
    description:
      "See how a small team can turn website enquiries into scheduled conversations with a clear owner, a next action and a short daily review.",
    published: "2026-12-31",
    lead: "A customer asks for a quote on Friday. Two colleagues read the message. On Monday, each assumes the other replied. One field could have prevented the mix-up. Who owns the next action?",
    sections: [
      {
        title: "Write down the handover",
        paragraphs: [
          "Start with a shared list of enquiries. Each row needs a contact, what they asked for, a stage and a dated next action. Give one person responsibility for the reply. A small team can record the owner at the start of a private note.",
          "A useful note might read “Maya will call on Tuesday at 11 am to confirm the number of locations before preparing a quote.” A colleague can pick that up without going through a week of messages.",
        ],
      },
      {
        title: "Automate one predictable step",
        paragraphs: [
          "Try an automatic reminder one day after the enquiry arrives. When a customer agrees to a specific callback, replace the default reminder with that time. After sending a proposal, schedule the next conversation while the details are fresh.",
          "Use a sample enquiry to test what happens if the customer submits twice, asks for a different time or decides against the project. A closed lead should leave the sales follow-up list. A won deal should have a delivery owner and an agreed next milestone.",
        ],
      },
      {
        title: "Review the exceptions each morning",
        paragraphs: [
          "Start with overdue replies. Then look at new enquiries and open deals without a next step. For each one, decide who acts and when. Leave a short note whenever the plan changes.",
          "At the end of the week, pick a stalled enquiry and trace it from the first message. If someone spent a day looking for the right price list, put that document beside the enquiry form. If the team missed the reminder, change where it appears.",
        ],
      },
    ],
    takeaway:
      "Before you finish a conversation, record the next action, the person responsible and the date. Make those three details easy for a colleague to find.",
    link: "Explore CRM integration",
  },
];

export type Article = (typeof articles)[number];
export function readingTime(article: Article) {
  const words = [article.lead, ...article.sections.flatMap((s) => s.paragraphs), article.takeaway]
    .join(" ")
    .trim()
    .split(/\s+/).length;
  return Math.ceil(words / 190) + " min read";
}
