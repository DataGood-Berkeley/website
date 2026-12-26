import type { KeyboardEvent } from "react";

/** A modal dialog lets Tab leave for the browser's own controls; keep it cycling inside. */
export function wrapTab(event: KeyboardEvent<HTMLDialogElement>) {
  if (event.key !== "Tab") return;
  const stops = event.currentTarget.querySelectorAll<HTMLElement>("button, a[href]");
  const first = stops[0];
  const last = stops[stops.length - 1];
  if (event.target !== (event.shiftKey ? first : last)) return;
  event.preventDefault();
  (event.shiftKey ? last : first).focus();
}
