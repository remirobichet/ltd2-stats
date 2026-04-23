# Legion Climb Monorepo

Monorepo with:

- `apps/web`: Nuxt 3 SPA (`ssr: false`)
- `apps/api`: NestJS API proxy and cache layer for Legion TD 2

## Environment

Copy `.env.example` to `.env` at the repository root.

Required:

- `LEGION_API_KEY`

Common local defaults are already provided for:

- `NUXT_PUBLIC_API_BASE_URL`
- `API_PORT`
- `LEGION_API_BASE_URL`
- `POCKETBASE_URL`
- `PROFILE_CACHE_TTL_MINUTES`

## PocketBase collection

Create a `players` collection with these fields:

- `player_name` text, unique
- `display_name` text
- `external_player_id` text
- `avatar_url` text
- `ranked_elo` number
- `wins` number
- `losses` number
- `games_played` number
- `win_rate` number
- `current_streak` number
- `lp_games_this_week` number
- `overall_elo` number
- `overall_peak_elo` number
- `overall_peak_elo_this_season` number
- `ladder_rank` number
- `last_synced_at` date
- `raw_payload` json

## Commands

```bash
pnpm install
pnpm dev:api
pnpm dev:web
pnpm build
pnpm lint
pnpm test
```

## MVP flow

1. `web` lets you search for a Legion TD 2 player by name.
2. `api` calls the documented Swagger-backed endpoints:
   - `GET /players/byName/{name}`
   - `GET /players/stats/{id}`
3. `api` normalizes the response and caches it in PocketBase when configured.
4. `web` shows a profile page with ranked summary stats.

## Notes

- The API key stays in the Nest app, never in the browser.
- The web app reads `NUXT_PUBLIC_API_BASE_URL` from the root `.env` through workspace scripts.
- Playwright is configured for the web app, but browser execution on this machine still depends on missing system libraries.
