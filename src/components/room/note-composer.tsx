"use client";

import { Send } from "lucide-react";
import { useState, type FormEvent, type KeyboardEvent } from "react";

import { Button } from "@/components/ui/button";
import { ROOM_NOTE_MAX, type RoomEventView } from "@/lib/room";
import { cn } from "@/lib/utils";

type NotePayload = {
  ok?: boolean;
  event?: RoomEventView;
  error?: string;
};

export function NoteComposer({
  incidentId,
  onPosted,
}: {
  incidentId: string;
  onPosted: (event: RoomEventView) => void;
}) {
  const [text, setText] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const canPost = text.trim().length > 0 && !pending;
  const nearLimit = text.length > ROOM_NOTE_MAX - 60;

  async function postNote() {
    if (!canPost) return;

    setPending(true);
    setError("");
    setStatus("");

    try {
      const response = await fetch(
        `/api/incidents/${encodeURIComponent(incidentId)}/events`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        },
      );
      const payload = (await response
        .json()
        .catch(() => null)) as NotePayload | null;

      if (!response.ok) {
        setError(payload?.error ?? "Could not post the note. Try again.");
        return;
      }

      if (payload?.event) {
        onPosted(payload.event);
      }

      setText("");
      setStatus("Note posted.");
    } catch {
      setError("Could not reach the room. Check the connection and try again.");
    } finally {
      setPending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void postNote();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      void postNote();
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-busy={pending}
      className="border-border-soft border-t px-4 py-4 sm:px-5"
    >
      <label htmlFor="room-note" className="text-sm font-semibold">
        Add a note
      </label>
      <p id="room-note-hint" className="text-dim mt-1 text-xs leading-5">
        Short, specific, and attributed to you.
      </p>

      <textarea
        id="room-note"
        name="note"
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={handleKeyDown}
        maxLength={ROOM_NOTE_MAX}
        rows={3}
        placeholder="What did you see?"
        aria-describedby={
          error ? "room-note-hint room-note-error" : "room-note-hint"
        }
        className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 placeholder:text-dim mt-3 min-h-24 w-full resize-y rounded-md border px-3 py-2 text-sm leading-6 transition-[border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none focus-visible:ring-[3px]"
      />

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-dim text-xs">Ctrl + Enter to post.</p>
        <span
          className={cn(
            "font-mono text-[10px]",
            nearLimit ? "text-primary" : "text-dim",
          )}
        >
          {text.length} / {ROOM_NOTE_MAX}
        </span>
      </div>

      {error ? (
        <p
          id="room-note-error"
          role="alert"
          className="text-destructive mt-2 text-xs"
        >
          {error}
        </p>
      ) : null}

      <p aria-live="polite" className="sr-only">
        {status}
      </p>

      <div className="mt-3 flex justify-end">
        <Button type="submit" size="sm" disabled={!canPost}>
          <Send aria-hidden="true" />
          {pending ? "Posting" : "Post note"}
        </Button>
      </div>
    </form>
  );
}
