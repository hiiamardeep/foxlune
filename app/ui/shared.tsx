import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { services, type Service } from "../lib/studio";

export function Label({ children }: { children: ReactNode }) {
  return <span className="kicker">{children}</span>;
}

export function Button({
  href = "/contact",
  children = "Get a free quote",
  outline = false,
}: {
  href?: string;
  children?: ReactNode;
  outline?: boolean;
}) {
  return (
    <Link href={href} className={"pill " + (outline ? "outline-btn" : "solid")}>
      {children}
      <ArrowUpRight />
    </Link>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="text-link">
      {children} <ArrowRight size={19} />
    </Link>
  );
}

export function Intro({
  label,
  title,
  body,
  children,
  art,
}: {
  label: ReactNode;
  title: ReactNode;
  body: string;
  children?: ReactNode;
  art?: string;
}) {
  return (
    <section className={"intro wrap" + (art ? " with-art" : "")}>
      <div>
        <Label>{label}</Label>
        <h1>{title}</h1>
        <p className="lead">{body}</p>
        {children}
      </div>
      {art && (
        <Image
          src={"/images/" + art + ".webp"}
          alt=""
          width={510}
          height={510}
          unoptimized
          className="glass"
        />
      )}
    </section>
  );
}

export function ServiceCards() {
  return (
    <div className="cards">
      {services.map((s, i) => (
        <Link key={s.slug} id={s.slug} href={"/services/" + s.slug} className="service-card rise">
          <div className="card-top">
            <span>0{i + 1}</span>
            <span className="round">
              <ArrowUpRight />
            </span>
          </div>
          <Image
            src={"/images/" + s.art + ".webp"}
            className="glass"
            alt=""
            width={240}
            height={240}
            unoptimized
          />
          <h3>{s.name}</h3>
          <p>{s.intro}</p>
          <span className="rate">{s.price}</span>
        </Link>
      ))}
    </div>
  );
}

export function FAQ({ items }: { items: Service["faq"] }) {
  return (
    <section className="wrap section split faq rise">
      <div>
        <Label>FAQ</Label>
        <h2>
          Common <em>questions.</em>
        </h2>
      </div>
      <div>
        {items.map(([question, answer]) => (
          <details key={question}>
            <summary>
              {question}
              <Plus size={22} />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Callout({ href = "/contact" }: { href?: string }) {
  return (
    <section className="callout">
      <div className="wrap rise">
        <Label>Start a project</Label>
        <h2>
          What are you <em>planning?</em>
        </h2>
        <Button href={href} />
      </div>
    </section>
  );
}

export function Process() {
  const steps = [
    [
      "Tell us your goal",
      "More bookings, a new online store or less time on paperwork. We start with the change you want to see.",
    ],
    [
      "Review your plan",
      "We outline the work, costs and milestones in a written quote. You decide what goes ahead.",
    ],
    [
      "Build and refine",
      "You review drafts as we work. After launch, we check the results together and agree on next steps.",
    ],
  ];
  return (
    <section className="wrap section split rise">
      <div>
        <Label>Our process</Label>
        <h2>
          From brief
          <br /> to <em>launch.</em>
        </h2>
      </div>
      <div>
        {steps.map(([title, body], i) => (
          <div className="step" key={title}>
            <span>0{i + 1}</span>
            <div>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
