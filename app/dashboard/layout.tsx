import "../ui/workspace.css";
import "./desk.css";
import { redirect } from "next/navigation";
import { isAdmin } from "../lib/admin";

export const metadata = { title: "Workspace", robots: { index: false, follow: false } };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/login");
  return children;
}
