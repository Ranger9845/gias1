# Gaia's Gifts — Website & Owner Dashboard

A fast, modern website for **Gaia's Gifts** (crystals, Reiki & healing classes,
Washington, NJ) with a built-in **owner dashboard** for managing classes — no
developer needed for day-to-day updates.

## Pages

| Page | File | What it does |
|------|------|--------------|
| Home | `index.html` | Welcome, offerings, mission |
| Classes | `classes.html` | Live class listing with category filters (reads from the dashboard) |
| About | `about.html` | The healers + values |
| Visit & Contact | `contact.html` | Address, map, phone, message form |
| **Owner Dashboard** | `dashboard.html` | Password-protected admin to add/edit/hide/delete classes |

## Owner Dashboard

Open `dashboard.html` (or click **Owner Login** in the menu).

- **Starter password:** `gaia` — change it under **Settings** right away.
- **Add / edit classes:** title, instructor, schedule, price, capacity, description,
  icon, and card color. Anything marked **Live** appears instantly on the Classes page.
- **Show / hide:** click a class's status chip to toggle visibility without deleting it.
- **Backup / Restore:** download a `.json` backup any time, and restore it later or on
  another computer.

## How data is stored

Class data is saved in the **browser** (localStorage) on the device used to edit it,
so it works instantly with zero setup or hosting fees. Use the **Backup** button to
keep a safe copy.

> Want edits to sync automatically across phones and computers? The code is structured
> so it can be upgraded to a cloud database later — the dashboard talks to a single
> `Store` module (`js/store.js`) that's easy to swap for an API backend.

## Running / hosting

It's a plain static site — no build step.

- **Preview locally:** open `index.html` in a browser, or run a tiny server:
  `python3 -m http.server` then visit `http://localhost:8000`.
- **Publish for free:** drag the folder into Netlify, or deploy to Vercel/GitHub Pages.
  All files are static HTML/CSS/JS.

## Structure

```
index.html  classes.html  about.html  contact.html  dashboard.html
css/styles.css
js/store.js       # shared data layer + seed classes + backup
js/site.js        # nav + shared site behavior
js/classes.js     # renders the public Classes page
js/dashboard.js   # owner dashboard logic
```
