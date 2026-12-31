import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Service } from "../lib/studio";

export function OfferingList({ service, compact }: { service: Service; compact?: boolean }) {
  return (
    <div className={compact ? "index-links" : "offer-grid"}>
      {service.offerings.map((o) => (
        <Link key={o.slug} href={"/services/" + service.slug + "/" + o.slug}>
          <div>
            {compact ? (
              o.name
            ) : (
              <>
                <h3>{o.name}</h3>
                <p>{o.benefit}</p>
              </>
            )}
          </div>
          <ArrowUpRight size={19} />
        </Link>
      ))}
    </div>
  );
}
