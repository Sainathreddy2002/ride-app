---
title: Ride app v1 product requirements
date: 2026-11-29
type: product
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-brainstorm
execution: code
status: requirements-only
repo: https://github.com/Sainathreddy2002/ride-app
---

# Ride app v1 product requirements

## Goal Capsule

**Objective:** A rider can sign in with Google, add vehicles, have rides detected in the background without opening the app, confirm whether to keep each ride (and which vehicle), optionally save a private route, and see their routes and travel heatmap on one simple map.

**Means:** Expo (React Native) app backed by Supabase, in personal repo `Sainathreddy2002/ride-app`.

**Product authority:** This document. Surrounding product ideas (vehicle care, public discovery, photos) are not active scope.

**Open blockers:** None for planning product behavior. Supabase project credentials and Google OAuth client setup are implementation prerequisites, not product gaps.

## Product Contract

### Summary

Build a private-circle native ride app: garage first, background ride detection with a Keep? confirm when a ride ends, optional promote-to-route, and one Airbnb-simple map with routes/heatmap toggle. Public sharing and vehicle maintenance tracking stay later.

### Problem Frame

Riders need a lightweight place to log real drives (including borrowed vehicles), keep favorite routes by mood, and see where they have been—without a heavy fleet or social network product on day one.

### How This Work Fits Together

<!-- ce-section: work-relationships -->

This plan covers **drive logging + private routes + travel map + account shell**. Broader Ride app areas (current understanding, not a roadmap):

- **Vehicle care** (insurance, PUC, service, brake/tyre reminders) — Can proceed independently of this plan; shares garage vehicles later.
- **Public route discovery** — Depends on private routes + privacy model in this plan; Enables mood-based browsing for strangers later.
- **Route photos** — Depends on routes existing; deferred to v2 by choice.

### Key Decisions

- **v1 focus = drives, routes, map, auth** over vehicle-care first `(session-settled: user-directed — chosen over care-first slices: user picked 2/3/4 plus shell 5)`. Governs R1–R20, R5b.
- **Private circle first; routes private by default** `(session-settled: user-approved — chosen over public-by-default: home/work leak risk; explicit share later)`. Governs R12, R16.
- **Background detect rides; always prompt Keep? with vehicle selectable** `(session-settled: user-directed — chosen over explicit Start-only and over auto-save without confirm: pocket-friendly logging + borrowed-vehicle discard)`. Governs R5–R10, R19.
- **Manual Start/End remains as a fallback** when detection misses a trip. Governs R5b.
- **Promote drive → route with name, mood, optional notes; photos later** `(session-settled: user-approved — chosen over heavy create form: keep post-drive friction low)`. Governs R11–R14.
- **One map, routes/heatmap toggle** `(session-settled: user-directed — chosen over routes-only or heatmap-only)`. Governs R15–R17.
- **Expo + Supabase; personal GitHub repo** `(session-settled: user-directed — chosen over full native / custom BE first: speed for private-circle v1)`. Governs R18–R20.
- **Push: active-drive + finish-logging nudge** `(session-settled: user-directed — chosen over skip or active-only)`. Governs R19.
- **Google sign-in only** `(session-settled: user-directed — chosen over Google+email)`. Governs R1.
- **Fixed common vehicle types** `(session-settled: user-directed — chosen over car+bike only or free-text other)`. Governs R3.
- **UI simplicity target: Airbnb-like** `(session-settled: user-directed — chosen over dense dashboard)`. Framing for flows and layout.

### Actors

- **Rider** — primary user; owns vehicles, logs drives, saves routes, views map.
- **System** — detects likely ride start/end in the background, records GPS during a candidate ride, and pushes Keep? / recording-health nudges.

### Requirements

**Account and onboarding**

- R1. Rider signs in with Google only.
- R2. After first sign-in, rider must add at least one vehicle and grant needed location permissions before background detection is enabled.
- R3. Vehicle type is chosen from a fixed common list (car, bike, scooter, truck, bus, and similar common types).
- R4. Rider can add, edit, and remove vehicles in a garage screen.

**Drive logging**

- R5. Primary path: the app detects a likely ride start and end in the background without the rider opening the app (after R2).
- R5b. Rider can still manually start and end a drive as a fallback when detection misses a trip.
- R6. While a candidate ride is active, the app records GPS track and speed samples suitable for path replay and heatmap.
- R7. When a ride looks finished (detected or manual end), the app always asks whether to keep the drive (in-app and via push if needed).
- R8. On that confirm screen, rider can select a vehicle or leave vehicle unset (e.g. borrowed vehicle).
- R9. Vehicle default: the only vehicle if one exists; otherwise the most recently used vehicle.
- R10. Discarded drives are not retained in history or heatmap.

**Routes**

- R11. On keep-drive, an optional quiet toggle offers “Also save as a route.”
- R12. New routes are private by default; making public is out of v1 UI (data model may reserve a privacy field for later).
- R13. Creating a route asks for a name (prefill from start/end places when available), one mood tag (highway / scenic / ghats / city), and optional notes.
- R14. Rider can list and open their private routes; a separate create-route-only flow is not required for v1 if promote-from-drive works.

**Map**

- R15. One primary map surface shows the rider’s saved routes as tappable lines and a travel heatmap derived from kept drives.
- R16. A simple control toggles or switches emphasis between routes and heatmap (Airbnb-simple, not a layer dashboard).
- R17. Tapping a route opens its detail (name, mood, notes, path).

**Platform shell**

- R18. Ship as Expo app for iOS and Android.
- R19. Push notifications cover: ride likely ended (open Keep?), active-recording issues (e.g. GPS lost), and a light finish-logging nudge if Keep? was deferred.
- R20. Backend is Supabase (auth, data, storage as needed); code lives in https://github.com/Sainathreddy2002/ride-app.

### Key Flows

**F1. First-run garage**

1. Google sign-in → empty garage.
2. Rider adds one or more vehicles (type + identifying fields).
3. Rider grants location (and related) permissions; background detection turns on once ≥1 vehicle exists.
4. Manual Start Drive remains available as fallback.

**F2. Detected ride + confirm**

1. Rider rides without opening the app → system detects start and records GPS/speed.
2. System detects likely end → push “Keep this ride?” → Keep? screen with vehicle picker (defaults per R9) and Discard / Keep.
3. If Keep and “Also save as a route” on → name, mood, optional notes → save private route + drive.
4. If Keep without route → save drive only.
5. If Discard → no history entry.
6. Manual Start/End uses the same Keep? path.

**F3. Map browse**

1. Open Map → see routes and/or heatmap via toggle.
2. Tap route → detail; return to map.

```mermaid
flowchart TD
  signin[Google sign-in] --> garage{Has vehicle and location?}
  garage -->|No| setup[Add vehicle and permissions]
  setup --> garage
  garage -->|Yes| detect[Background detect ride]
  detect --> record[Record GPS and speed]
  record --> endDetect[Detect ride ended]
  endDetect --> push[Push Keep this ride]
  push --> keep{Keep drive?}
  keep -->|No| discard[Discard]
  keep -->|Yes| vehicle[Confirm vehicle]
  vehicle --> routeToggle{Save as route?}
  routeToggle -->|Yes| routeMeta[Name mood notes]
  routeMeta --> saved[Drive and private route saved]
  routeToggle -->|No| driveOnly[Drive saved]
  saved --> map[Map routes or heatmap]
  driveOnly --> map
  garage -->|Fallback| manual[Manual start or end]
  manual --> keep
```

### Acceptance Examples

- AE1. Covers R2, R5. New user with zero vehicles does not get background detection until they add a vehicle and grant location permission.
- AE1b. Covers R5, R7, R19. Rider leaves phone in pocket, rides, stops; receives Keep? push without having opened the app; Discard or Keep works as usual.
- AE2. Covers R7–R10. Rider was on a friend’s bike, leaves vehicle unset, chooses Keep → drive appears in history without a garage vehicle; heatmap includes that path.
- AE3. Covers R7, R10. Rider chooses Discard on a false-positive detection (e.g. bus ride) → drive does not appear in history or heatmap.
- AE4. Covers R9. Rider with two cars sees most recently used car preselected on Keep screen, can change it.
- AE5. Covers R11–R13. Rider keeps a drive and enables save-as-route, enters “BLR → Coorg”, mood scenic, notes “foggy morning” → private route appears on map and in route list.
- AE6. Covers R12. Newly created route is not visible to other accounts.
- AE7. Covers R15–R17. Rider switches map to heatmap, then to routes, taps a line, sees name/mood/notes.
- AE8. Covers R5b, R19. Detection misses a trip → rider uses Manual Start/End; if GPS is lost mid-ride, they get a recording notification; deferred Keep? gets a finish-logging nudge.

### Success Criteria

- A rider can complete F1→F2→F3 on a device without asking support what to do next.
- A typical pocket ride can be confirmed via Keep? without opening the app to start recording.
- Discard never pollutes history or heatmap.
- Map remains one surface with a single clear mode control (not a multi-panel analytics UI).
- Private-by-default holds for all v1-created routes.

### Scope Boundaries

**In v1**

- Google auth, garage, background ride detection + Keep? confirm, manual Start/End fallback, promote-to-route, private routes, map routes+heatmap, Expo iOS+Android, Supabase, Keep?/recording/finish-logging pushes.

**Deferred for later**

- Vehicle care (insurance, PUC, service intervals, brake/tyre).
- Public discovery / mood browse for strangers.
- Route photos.
- Primary separate create-route-only / import flows.
- Email magic link and other OAuth providers.
- Making a route public from the UI.

**Non-goals**

- Ride-hailing, payments, or driver/passenger matching.
- Live social feed or chat.
- Fully native Swift/Kotlin dual apps for v1.

### Outstanding Questions

**Deferred to Planning**

- Exact vehicle type enum values and required fields (name vs plate).
- Ride start/end detection signals (speed, motion, significant location) and false-positive handling.
- GPS sampling rate, always/background location policy, OS permission UX, and battery tradeoffs.
- Heatmap aggregation approach (client vs server).
- Map provider choice within Expo ecosystem.
- Whether unfinished “Keep?” state is local-only draft or synced draft.
- Supabase schema and RLS policies for drives, tracks, routes.
- Notification copy and timing thresholds for detected end vs deferred Keep?.

**Resolve Before Planning**

- (none)
