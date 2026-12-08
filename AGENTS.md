# Project Rules & Constraints (AGENTS.md)

## Role & Goal
You are building a personal dashboard web application ("Личный календарь и новости") according to strict product requirements. Follow an iterative, PR-based workflow: complete only the current requested chapter, verify types and build (`npm run build`), and keep changes clean and minimal.

## Tech Stack (Strict)
- Framework: Next.js (App Router) + TypeScript (`strict: true`)
- Styling: Tailwind CSS (clean Bento-grid layout, light neutral palette: `#F8FAFC` background, white cards with `border-slate-200`, `indigo-600` primary accent)
- State Management: Zustand with `persist` middleware (`localStorage`)
- News Parsing: Server-side Route Handler using `rss-parser` (real RSS feeds, no paid API keys required out of the box)
- Icons: `lucide-react`
- Dates: `date-fns`

## Hard Product Constraints (Never Violate)
1. **No Fake News:** Never generate, mock, or hardcode fake news articles. If RSS sources fail or are unreachable, render a clear error state with a "Retry" button.
2. **Entertainment Disclaimers:** Always label Horoscope, Daily Affirmation (Установка), Tarot card, and Dice roll explicitly as entertainment content ("Развлекательный контент").
3. **Explicit User Triggers:** Tarot card and Dice roll results must NEVER be shown automatically on load — they appear only after an explicit user click. Document and enforce clear re-roll rules in the UI.
4. **Date-Bound Habits:** Habit completions are strictly bound to the selected date (`YYYY-MM-DD`). Switching dates in the calendar must show completions for that specific day.
5. **Birthdate Validation:** Validate birthdate (cannot be in the future, age must be between 1 and 120 years).
6. **Transparent News Ranking:** Every news item must display a human-readable explanation of why it was selected/ranked based on user interests and feedback weights. Users must be able to view current adaptation weights and reset them.
7. **Persistence:** All user profile data, habits, daily completions, entertainment daily caches, and news adaptation weights must survive page reloads via `localStorage`.

## Code Quality & Workflow Rules
- Do not install extra UI libraries (no MUI, Chakra, AntD) or heavy state/ORM packages.
- Keep components modular: `src/components/profile`, `src/components/calendar`, `src/components/entertainment`, `src/components/news`, `src/store`, `src/lib`.
- Before finishing any task, run `npm run lint` and `npm run build` to ensure zero TypeScript or build errors.
- At the end of every chapter, append a concise log entry to `AI_WORKFLOW.md` describing: what was built, key technical decisions, and any edge cases handled.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
