# Ride

Private-circle ride app (Expo + Supabase): Google sign-in, garage-first onboarding, background ride detect with **Keep?** confirm, manual Start/End fallback, private routes, and one map with routes/heatmap toggle.

Product authority: [`docs/2026-11-29-1016-product-ride-app-v1-plan.md`](docs/2026-11-29-1016-product-ride-app-v1-plan.md) (see also [`docs/README.md`](docs/README.md)).

## Open this folder

- **Finder:** `/Users/sainath/Desktop/ride-app`
- **Cursor:** File → Open Folder… → choose `/Users/sainath/Desktop/ride-app`

## Run locally

```bash
cd ~/Desktop/ride-app
npm install
cp .env.example .env   # then fill secrets
npx expo start
```

Without secrets, use **Continue in scaffold mode** on the sign-in screen to exercise garage, Keep?, manual drives, and the map toggle.

## Secrets

| Variable | Where | Notes |
| --- | --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | `.env` | Project URL from Supabase settings |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | `.env` | Anon/public key only |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | `.env` | Required for Expo Google ID token flow |
| `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` | `.env` | iOS OAuth client |
| `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID` | `.env` | Android OAuth client |

Also enable the Google provider in the Supabase dashboard and add the Expo redirect URI (`rideapp://` / Expo auth session redirect).

**Do not** put the Supabase **service role** key in the mobile app or commit `.env`.

Optional mirrors live under `app.json` → `expo.extra` (placeholders only in git).

## Tabs (Airbnb-simple)

1. **Map** — routes / heatmap toggle  
2. **Drives** — manual Start/End + stub background detect  
3. **Keep?** — confirm vehicle, optional save-as-route, Discard  
4. **Garage** — vehicles + location gate for detection  
5. **Account** — Google session / scaffold sign-out  

## Backend sketch

See `supabase/migrations/001_initial.sql` for tables + RLS (owner-only; routes private by default). Discarded drives are not retained (delete `pending_keep` rows / never write `kept`).

## Out of scope (v1)

Vehicle care, public route discovery, route photos.
