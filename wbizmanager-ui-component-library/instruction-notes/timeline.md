## ActivityTimeline
Recent events on a dashboard card or a record: tinted icon circle, title, who/detail, time. Icons are blue; only an event that is itself the outcome being tracked takes a colour (payment received or run paid green, failed rose). Show 3–5, link "View all".

## ProgressTimeline
Where a record is in its approval flow (replaces the old StageProgress): done = green tick with who and when, current = blue ring with who acts next, upcoming = grey. Use in SidePanels and detail pages.

## Rules
Records move forward only through the current step's action (Submit, Approve, Pay). Rejecting sends the record back and is shown on the step.
- For live activity (today's check-ins and breaks), pass `animateNew` to ActivityTimeline so each new event fades up into place.
