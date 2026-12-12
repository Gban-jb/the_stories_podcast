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
        <label htmlFor={`ms-${request.id}`} className="label text-dust-deep">
          Status
        </label>
        <select
          id={`ms-${request.id}`}
          name="status"
          defaultValue={request.status}
          className="mt-2 border border-ink-edge-strong bg-ink px-3.5 py-3 text-sm text-bone focus:border-signal focus:outline-none"
        >
          <option value="NEW">New</option>
          <option value="REVIEWING">Reviewing</option>
          <option value="CALL_BOOKED">Call booked</option>
          <option value="MET">Met</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      <div className="min-w-[14rem] flex-1">
        <label htmlFor={`mn-${request.id}`} className="label text-dust-deep">
          Private notes
        </label>
        <input
          id={`mn-${request.id}`}
          name="notes"
          defaultValue={request.notes ?? ""}
          placeholder="Call booked for 14 Dec"
          className="mt-2 w-full border border-ink-edge-strong bg-ink px-3.5 py-3 text-sm text-bone placeholder:text-dust-deep focus:border-signal focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="label border border-signal px-5 py-3 text-signal transition-colors hover:bg-signal hover:text-ink disabled:opacity-50"
      >
        {pending ? "Saving…" : "Save"}
      </button>

      {state && (
        <p role="status" className={`text-sm ${state.ok ? "text-signal" : "text-peak"}`}>
          {state.message}
        </p>
      )}
    </form>
  );
}
