# Second Brain — Project Guide for Claude Code

## What this is
A personal "second brain" app for one user (me), used mainly on an Android phone.
It holds a bit of everything: thoughts, places I've visited (food and travel, with
photos and taste notes), music recommendations, books, plans, study notes and to-dos.

I am learning to code. Explain what you're doing in plain language, one step at a
time, and tell me how to test each change on my phone.

## Tech stack (do not change without asking me)
- React + Vite + TypeScript
- Installable PWA (manifest + service worker via `vite-plugin-pwa`), fully offline
- Local storage: IndexedDB via Dexie. Store photos as Blobs in IndexedDB.
- Styling: Tailwind CSS, mobile-first, dark theme by default
- Routing: React Router
- Deploy: GitHub Pages via a GitHub Actions workflow
- No backend. Optional "Sign in with Google" only for Drive sync (Stage 5): the app talks
  straight to the user's Google Drive app-data folder (scope `drive.appdata`). Setup: `docs/google-drive-sync.md`

## Core idea: one "Item" with types
Every entry is an Item, and every Item shares these fields:
- `id`, `type`, `title`, `body` (markdown), `tags[]`, `createdAt`, `updatedAt`
- `pinned` (bool), `archived` (bool)
- Links: any `[[Title]]` in the body links to another Item; show backlinks

Each type adds its own fields:

| Type | Extra fields |
|---|---|
| Thought | (none, just body) for quick ideas, reflections, journal |
| Task | `due`, `priority` (low/med/high), `done`, `projectId?` |
| Place | `category` (food/travel/cafe/other), `location` (name + optional lat/lng), `visitedOn`, `photos[]`, `rating` (1–5), `dishes[]`, `tasteNotes`, `priceLevel` (₹–₹₹₹₹), `wouldReturn` (bool), `withWhom?` |
| Music | `artist`, `kind` (song/album/artist), `recommendedBy?`, `link?`, `status` (to-listen/listened/favourite), `rating?`, `mood?` |
| Book | `author`, `status` (to-read/reading/done/dropped), `rating?`, `startedOn?`, `finishedOn?`, `highlights[]` |
| Study | `subject`, `source?`, `flashcards[]` ({q, a, nextReview, interval, ease}) |
| Plan | `goal`, `deadline?`, `status` (idea/active/done), linked Tasks |
| Habit | `checkins[]` (dates 'YYYY-MM-DD' ticked done) — added in Stage 4 |

## Screens
- **Inbox**: everything captured but not yet sorted (default for quick capture)
- **Today**: tasks due today or overdue, study cards due, pinned items, a daily note
- **Library**: filter by type, tag, status and rating; sort by date or rating
- **Item view/edit**: a form that changes with the type, plus markdown body, photos, backlinks
- **Search**: full-text over title, body, tags and type-specific fields
- **Settings**: export/import, storage usage, theme

Quick capture: a floating + button on every screen. It opens a sheet where I pick a
type (Thought is the default) and save in one or two taps.

## Rules
- Mobile first. Tap targets ≥ 44px; must feel good one-handed on a phone.
- Compress photos on the device before saving (max 1600px on the long side, JPEG ~0.8).
- Call `navigator.storage.persist()` on first run so Android doesn't clear the data.
- Never lose data: every schema change needs a Dexie version migration.
- Export = one ZIP (JSON of all Items + photo files). Import restores it exactly.
- Keep components small; one feature per commit with a clear message.
- After each stage: run the build, fix errors, and tell me how to test it.

## Roadmap (build ONE stage at a time; wait for me before the next)
1. **Foundation**: PWA shell, Dexie DB, Item model, Thought + Task + Place (with
   photos), Inbox, Library list, quick capture, export/import, GitHub Pages deploy
2. **All types**: Music, Book, Study, Plan; tags; filters; full-text search
3. **Connections**: `[[links]]`, backlinks, Today screen, daily note
4. **Power features**: map of Places (Leaflet + OpenStreetMap), spaced-repetition
   review for Study flashcards, Plans linked to Tasks, streaks/XP for habits
5. **Later**: sync and backup across devices (e.g. Supabase or Google Drive), and
   optional AI features through the Claude API (summaries, auto-tags, "related notes")

## Current status
- [x] Stage 1 (Foundation) done
- [x] Stage 2 (All types, tags, filters, search) done
- [x] Stage 3 (links, backlinks, Today, daily note) done
- [x] Stage 4 (map, flashcard review, Plans↔Tasks, Habits, XP/streak) done
- [x] Stage 5a (Google Drive sync) built — waiting for review. AI features (Claude API) skipped for now.
- DB is at Dexie version 4 (v2: `dailyDate` index; v3: `events` table = XP log, backfilled on upgrade;
  v4: `tombstones` table = deletions, so sync doesn't bring deleted things back)
- Sync: Drive holds `sync.json` (items, events, photo info, tombstones) + `photo-<id>.jpg` files.
  Merge (`src/sync/merge.ts`): newest `updatedAt` wins; a tombstone wins only if newer than the last edit.
  Any code that deletes an item/photo/XP event must also add a tombstone.
- XP: task 10 (high 15), habit 5, daily note 5, card review 2; 100 XP per level
- Note: Items also have an `inbox` (bool) field: true until sorted out of the Inbox
