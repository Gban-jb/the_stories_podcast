"use client";

import { useActionState } from "react";
import { updateSuggestionAction, type ActionResult } from "@/app/admin/actions";

type Suggestion = {
  id: string;
  status: string;
  notes: string | null;
};

/** Status and private notes. The suggestion's own content is never editable. */
export function AdminSuggestionRow({ suggestion }: { suggestion: Suggestion }) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(
    updateSuggestionAction,
    null,
  );

  return (
    <form action={action} className="flex flex-wrap items-end gap-4">
      <input type="hidden" name="id" value={suggestion.id} />

      <div>
        <label htmlFor={`status-${suggestion.id}`} className="label text-muted">
          Status
        </label>
        <select
          id={`status-${suggestion.id}`}
          name="status"
          defaultValue={suggestion.status}
          className="mt-2 border border-rule-strong bg-paper px-3.5 py-3 text-sm text-ink focus:border-brick focus:outline-none"
        >
          <option value="NEW">New</option>
          <option value="REVIEWING">Reviewing</option>
          <option value="CONTACTED">Contacted</option>
          <option value="BOOKED">Booked</option>
          <option value="DECLINED">Declined</option>
        </select>
      </div>

      <div className="min-w-[14rem] flex-1">
        <label htmlFor={`notes-${suggestion.id}`} className="label text-muted">
          Private notes
        </label>
        <input
          id={`notes-${suggestion.id}`}
          name="notes"
          defaultValue={suggestion.notes ?? ""}
          placeholder="Emailed 3 Dec, no reply yet"
          className="mt-2 w-full border border-rule-strong bg-paper px-3.5 py-3 text-sm text-ink placeholder:text-muted focus:border-brick focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="label border border-brick px-5 py-3 text-brick transition-colors hover:bg-brick hover:text-paper disabled:opacity-50"
      >
        {pending ? "Saving…" : "Save"}
      </button>

      {state && (
        <p role="status" className={`text-sm ${state.ok ? "text-brick" : "text-brick"}`}>
          {state.message}
        </p>
      )}
    </form>
  );
}
