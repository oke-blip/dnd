# Midnight Misfits

A dark-fantasy, browser-based D&D 5e-compliant character forge and (eventually) campaign engine. Built with Next.js 15, TypeScript, Tailwind v4, shadcn/ui-style components, Framer Motion, Howler.js, and Supabase.

## Phase 1 scope

- Loading screen + animated main menu with ambient audio
- Settings (audio / video / gameplay) with persistence
- Credits + Guide screens
- Three save slots with empty / active states
- Full 5-step character creation wizard
  1. Race (FC5 compendium — 125 bloodlines)
  2. Class (FC5 compendium — official callings)
  3. Mastery / Life Skills (6 options)
  4. Attribute finishing + 10-slot inventory
  5. AI portrait selection (stubbed — pluggable adapter)
- Supabase persistence (Postgres + Auth + Storage) with anonymous sessions

## Getting started

```bash
npm install
npm run migrate:assets     # copies _source-assets into public/assets
npm run parse:compendium   # regenerates lib/dnd/compendium from FC5 XML
cp .env.example .env       # then fill in Supabase keys
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Architecture

See `_source-assets/` for original reference art and `5E_CharacterSheet_Fillable.pdf` for the rules reference used while encoding `lib/dnd/*.ts`.

Key folders:

- `app/` — Next.js App Router routes (menu group + API routes)
- `components/` — UI primitives, menu components, wizard components
- `lib/dnd/` — Pure D&D 5e data + rules pipeline
- `lib/providers/` — Pluggable AI image provider adapter
- `lib/supabase/` — Typed Supabase client/server helpers
- `lib/audio/` — Howler-backed audio bus
- `lib/state/` — Zustand stores
- `content/` — MDX-style designer-editable lore + guide entries
- `scripts/migrate-assets.ts` — copies source images into `public/assets/`
