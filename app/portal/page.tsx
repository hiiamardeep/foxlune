import "../ui/workspace.css";
import "./portal.css";
import { Portal } from "./portal";
export const metadata = {
  title: "Client portal",
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};
export default function PortalPage() {
  return <Portal />;
}
