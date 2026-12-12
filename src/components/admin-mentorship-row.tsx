"use client";

import { useActionState } from "react";
import { updateMentorshipAction, type ActionResult } from "@/app/admin/actions";

export function AdminMentorshipRow({
  request,
}: {
  request: { id: string; status: string; notes: string | null };
}) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(
    updateMentorshipAction,
    null,
  );

  return (
    <form action={action} className="flex flex-wrap items-end gap-4">
      <input type="hidden" name="id" value={request.id} />

      <div>
        <label htmlFor={`ms-${request.id}`} className="label text-muted">
          Status
        </label>
        <select
          id={`ms-${request.id}`}
          name="status"
          defaultValue={request.status}
          className="mt-2 border border-rule-strong bg-paper px-3.5 py-3 text-sm text-ink focus:border-brick focus:outline-none"
        >
          <option value="NEW">New</option>
          <option value="REVIEWING">Reviewing</option>
          <option value="CALL_BOOKED">Call booked</option>
          <option value="MET">Met</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      <div className="min-w-[14rem] flex-1">
        <label htmlFor={`mn-${request.id}`} className="label text-muted">
          Private notes
        </label>
        <input
          id={`mn-${request.id}`}
          name="notes"
          defaultValue={request.notes ?? ""}
          placeholder="Call booked for 14 Dec"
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
