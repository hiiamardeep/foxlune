import { Brand } from "../../ui/brand";
import { AccountForm } from "../../ui/account";
import "../../ui/workspace.css";

export const metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <main className="workspace sign-in">
      <div className="login-side">
        <Brand />
        <AccountForm initial="login" />
        <a href="/" className="crm-link">
          ← Back to website
        </a>
      </div>
      <div className="login-art" aria-hidden="true" />
    </main>
  );
}
