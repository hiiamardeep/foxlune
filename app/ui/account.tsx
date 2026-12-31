"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Check, Copy, KeyRound, MoveLeft } from "lucide-react";

type Mode = "login" | "change" | "generate" | "recover";
const labels = {
  login: "Sign in",
  change: "Change password",
  generate: "Generate recovery code",
  recover: "Reset password",
};

export function AccountForm({ initial }: { initial: Mode }) {
  const [mode, setMode] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);
  const login = mode === "login";
  const recover = mode === "recover";

  function switchMode(next: Mode) {
    setError("");
    setNotice("");
    setMode(next);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const { password, nextPassword, confirmation, code } = Object.fromEntries(new FormData(form));
    setError("");
    setNotice("");
    if (nextPassword !== confirmation) {
      setError("New passwords don’t match.");
      return;
    }
    setBusy(true);
    try {
      const result = await fetch("/api/session", {
        method: login ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: mode, password, nextPassword, code }),
      });
      if (result.status === 401) {
        if (!login) window.location.replace("/login");
        else setError("Invalid password. Try again or use a recovery code.");
        return;
      }
      if (result.status === 429) {
        setError("Too many attempts. Wait a minute and try again.");
        return;
      }
      if (!result.ok) {
        setError(
          (await result.json().catch(() => null))?.error || "Unable to complete your request. Please retry.",
        );
        return;
      }
      if (login) {
        window.location.replace("/dashboard");
        return;
      }
      form.reset();
      if (recover) {
        switchMode("login");
        setNotice("Password reset. Sign in and generate a new recovery code in Settings.");
      } else if (mode === "change") setNotice("Password changed. Other sessions have been signed out.");
      else {
        setCode((await result.json()).code);
        setCopied(false);
      }
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  if (code)
    return (
      <div className="saved-code" role="status">
        <strong>Store this code in your password manager.</strong>
        <p>It’s shown once. Your previous code is invalid.</p>
        <code>{code}</code>
        <button
          className="crm-btn"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code);
              setCopied(true);
            } catch {
              setError("Select and copy the code manually.");
            }
          }}
        >
          {copied ? <Check /> : <Copy />}
          {copied ? "Copied" : "Copy code"}
        </button>
        <button
          className="crm-link"
          onClick={() => {
            setCode("");
            setError("");
          }}
        >
          I’ve saved it
        </button>
        {error && <p role="alert">{error}</p>}
      </div>
    );
  return (
    <form onSubmit={submit} className="account-form" key={mode}>
      {initial === "login" && (
        <div>
          <h1>{recover ? "Recover access" : "Foxlune Admin"}</h1>
          <p>
            {recover
              ? "Use the one-time code saved from Settings."
              : "Sign in to manage enquiries and client projects."}
          </p>
        </div>
      )}
      {notice && (
        <p role="status" className="crm-notice">
          {notice}
        </p>
      )}
      {recover ? (
        <label>
          Recovery code
          <input name="code" autoComplete="off" maxLength={128} required />
        </label>
      ) : (
        <label>
          {login ? "Password" : "Current password"}
          <input name="password" type="password" autoComplete="current-password" maxLength={1024} required />
        </label>
      )}
      {(recover || mode === "change") && (
        <>
          <label>
            New password
            <input
              name="nextPassword"
              type="password"
              placeholder="At least 12 characters"
              autoComplete="new-password"
              minLength={12}
              maxLength={256}
              required
            />
          </label>
          <label>
            Confirm new password
            <input name="confirmation" type="password" autoComplete="new-password" required />
          </label>
        </>
      )}
      {error && (
        <p className="crm-error" role="alert">
          {error}
        </p>
      )}
      <button className="crm-btn primary" type="submit" disabled={busy}>
        {busy ? "Please wait…" : labels[mode]}
        {login ? <ArrowRight /> : <KeyRound />}
      </button>
      {initial === "login" && (
        <button
          type="button"
          disabled={busy}
          className="crm-link"
          onClick={() => switchMode(login ? "recover" : "login")}
        >
          {login ? (
            "Forgot password?"
          ) : (
            <>
              <MoveLeft /> Back to sign in
            </>
          )}
        </button>
      )}
      {recover && <p>If you haven’t saved a code, contact the service owner for a reset.</p>}
    </form>
  );
}
