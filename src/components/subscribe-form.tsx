"use client";

import { useState } from "react";

type State =
  | { status: "idle" }
  | { status: "sending" }
  | { status: "done" }
  | { status: "error"; message: string };

/**
 * Email capture. Writes to the Subscriber table — wire it to a mail provider
 * when there's actually something to send.
 */
export function SubscribeForm({
  source = "site",
  tone = "paper",
}: {
  source?: string;
  /** `brick` for the newsletter band, where the form sits on #982F23. */
  tone?: "paper" | "brick";
}) {
  const onBrick = tone === "brick";
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setState({ status: "sending" });

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, source }),
      });

      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        setState({
          status: "error",
          message: body?.error ?? "That didn't go through. Try again in a moment.",
        });
        return;
      }
      setState({ status: "done" });
      setEmail("");
    } catch {
      setState({
        status: "error",
        message: "No connection. Check your network and try again.",
      });
    }
  }

  if (state.status === "done") {
    return (
      <p className={`text-lede ${onBrick ? "text-cream" : "text-brick"}`}>
        You&apos;re on the list. The next episode lands in your inbox.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="max-w-md">
      <label
        htmlFor="subscribe-email"
        className={`label ${onBrick ? "text-paper/70" : "text-muted"}`}
      >
        Email address
      </label>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <input
          id="subscribe-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state.status === "error") setState({ status: "idle" });
          }}
          placeholder="you@example.com"
          aria-describedby={state.status === "error" ? "subscribe-error" : undefined}
          aria-invalid={state.status === "error"}
          className={`min-w-0 flex-1 rounded-full border-2 px-5 py-3.5 text-sm focus:outline-none ${
            onBrick
              ? "border-paper/25 bg-paper/10 text-cream placeholder:text-paper/50 focus:border-paper/60"
              : "border-rule-strong bg-paper-sunk text-ink placeholder:text-muted focus:border-brick"
          }`}
        />
        <button
          type="submit"
          disabled={state.status === "sending"}
          className={`shrink-0 rounded-full px-6 py-3.5 text-[0.8125rem] font-semibold transition-colors disabled:opacity-50 ${
            onBrick
              ? "bg-cream text-brick hover:bg-paper"
              : "bg-brick text-paper hover:bg-brick-deep"
          }`}
        >
          {state.status === "sending" ? "Adding…" : "Notify me →"}
        </button>
      </div>

      {state.status === "error" && (
        <p
          id="subscribe-error"
          role="alert"
          className={`mt-3 text-sm ${onBrick ? "text-cream" : "text-brick"}`}
        >
          {state.message}
        </p>
      )}
      <p className={`mt-3 text-xs ${onBrick ? "text-paper/60" : "text-muted"}`}>
        One email per episode. Unsubscribe anytime.
      </p>
    </form>
  );
}
