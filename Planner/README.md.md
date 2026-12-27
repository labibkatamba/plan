# The Yearbook — 2027

> *2027 — A year to make count.*

A responsive personal productivity planner built with **HTML**, **CSS**, and **Vanilla JavaScript**. No frameworks, no backend, no API keys required.

## Features

- **Overview Dashboard**: Live-updating summary with SVG progress rings, yearly countdown, today's focus, and daily check-in snapshot.
- **Goals & Milestones**: Create, edit, and delete goals, manage checkable milestones, and track individual and overall completion percentages.
- **7-Day Habit Tracker**: Add/delete habits, toggle daily completions over a rolling 7-day grid, and track streaks.
- **Weekly Planner**: Monday–Sunday cards for daily focus, priorities, and tasks with instant auto-save.
- **Daily Check-in**: Track water intake, sleep hours, and physical activity with date switching and history.
- **Local Persistence & Backups**: Automatically saves to browser `localStorage`, with JSON Export, JSON Import, and a Reset confirmation modal.

## Project Structure

- `index.html` — Page structure and views
- `styles.css` — Dark theme, vibrant accents, 3D hover/transition animations, and responsive layout
- `app.js` — All interactivity, calculations, `localStorage` persistence, and backup/restore logic
- `README.md` — Setup and deployment instructions

## Running Locally

1. Keep all four files in the same folder.
2. Open `index.html` directly in any modern browser (Chrome, Edge, Firefox, Safari).

## Deploying on GitHub Pages

1. Create a new repository on GitHub (e.g., `the-yearbook-2027`).
2. Upload `index.html`, `styles.css`, `app.js`, and `README.md` to the root of the repository.
3. Go to **Settings → Pages**.
4. Under **Source**, choose **Deploy from a branch**, select `main` and `/ (root)`, then click **Save**.
5. Your site will be live at `https://<your-username>.github.io/the-yearbook-2027/`.
