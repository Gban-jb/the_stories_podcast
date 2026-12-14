"use client";

import { useActionState } from "react";
import { updateSponsorAction, type ActionResult } from "@/app/admin/actions";

type Enquiry = {
  id: string;
  status: string;
  notes: string | null;
};

/** Status and private notes. The enquiry's own content is never editable. */
export function AdminSponsorRow({ enquiry }: { enquiry: Enquiry }) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(
    updateSponsorAction,
    null,
  );

  return (
    <form action={action} className="flex flex-wrap items-end gap-4">
      <input type="hidden" name="id" value={enquiry.id} />

      <div>
        <label htmlFor={`sponsor-status-${enquiry.id}`} className="label text-muted">
          Status
        </label>
        <select
          id={`sponsor-status-${enquiry.id}`}
          name="status"
          defaultValue={enquiry.status}
          className="mt-2 border border-rule-strong bg-paper px-3 py-2 text-sm text-ink"
        >
          {["NEW", "REVIEWING", "IN_TALKS", "AGREED", "DECLINED"].map((s) => (
            <option key={s} value={s}>
              {s.replace("_", " ").toLowerCase()}
            </option>
          ))}
        </select>
      </div>

      <div className="min-w-60 flex-1">
        <label htmlFor={`sponsor-notes-${enquiry.id}`} className="label text-muted">
          Private notes
        </label>
        <input
          id={`sponsor-notes-${enquiry.id}`}
          name="notes"
          defaultValue={enquiry.notes ?? ""}
          className="mt-2 w-full border border-rule-strong bg-paper px-3 py-2 text-sm text-ink"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="label border border-brick bg-brick px-5 py-2.5 text-paper disabled:opacity-50"
      >
        {pending ? "Saving…" : "Save"}
      </button>

      {state && (
        <p className={`text-sm ${state.ok ? "text-body" : "text-brick"}`}>
          {state.message}
        </p>
      )}
    </form>
  );
}
