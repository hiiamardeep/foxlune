import Link from "next/link";
import Image from "next/image";

export function Brand() {
  return (
    <Link href="/" className="wordmark">
      <Image src="/icon.svg" alt="" width={42} height={40} unoptimized />
      Foxlune
    </Link>
  );
}
