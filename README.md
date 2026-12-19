# Vehli Janta
**ਵਿਹਲੀ ਜਨਤਾ** — *"the unemployed crew"*

Hi! This is Vehli Janta, a little hobby PWA built as a learning project. As someone who has way too many hobbies and never enough time, I kept starting things and forgetting about them. This was made to help me pick one small thing to do, remember what I've made, and keep track of my Sikhi practice too.

It's written in plain HTML, CSS, and JavaScript

👉 **Try it here:** https://fouj96crore.github.io/vehli-janta-hobby-tracker/

## Table of contents
* [What the app does](#what-the-app-does)
* [Features](#features)
  * [Now (the home page)](#now-the-home-page)
  * [Hobbies](#hobbies)
  * [Journal](#journal)
  * [Shelf](#shelf)
  * [Sikhi](#-sikhi)
  * [Breaks, calendar and holiday planner](#breaks-calendar-and-holiday-planner)
  * [Learn the world](#learn-the-world)
  * [Memory pages and monthly recap](#memory-pages-and-monthly-recap)
  * [Doomsday trainer](#doomsday-trainer)
  * [Cloud sync](#cloud-sync)
  * [Memorising Gurbani](#memorising-gurbani)
  * [Settings and backup](#settings-and-backup)
* [Credits and sources](#credits-and-sources)

## What the app does
When I have some free time, I open the app and ask, *"What should I do right now?"* I tell it how much time and energy I have, and it suggests one tiny step from one of my hobbies. That's it. No pressure.

Some rules I gave myself while making it:
* **Max 3 active hobbies.** Everything else waits in a "Someday Vault" so I don't spread myself too thin.
* **No guilt.** A quiet week is fine and resting counts too, that's why there aren't any streaks.
* **Rest is the default.** In the holiday planner, every day starts as a rest day, and you only add one light block if you want.
* **Everything stays on your device.**

## Features

### Now (the home page)
* Pick your free time (15 min, 45 min, 2 h+) and your energy (Cozy/tired, Normal, Inspired) to get a concrete micro-step from your active hobbies—or let it suggest something from Sikhi or Learning.
* Shows an arbitrary *pankti* (line) from Gurbani each time you open it.
* Shows your three active hobbies and a mini view of your current break plan.

### Hobbies
* Keep up to 3 active hobbies. If you bring in a 4th, it asks which one should rest in the Someday Vault.
* Add your own hobbies with a name, one of 37 icons, a colour, and your own micro-steps.
* Link projects to several hobbies at once (for example, a *Gatra Loopi* uses sewing, crochet, and knitting), set a "make it by..." date, and tick off small steps.

### Journal
* A simple memory and progress log with quick notes tagged *Practised*, *Made something*, *Learned*, or *Rested*.

### Shelf
* A photo shelf of finished things. Photos are shrunk to a max 1200 px JPEG so they don't fill up your phone.

### 🪯 Sikhi
* **Asa di Vaar kanth kirtan tracker:** All 24 sets (*chhakka*, *saloks*, and *pauri*). Each part goes *Not yet → Learning → Kanth*, with the full Gurmukhi to read along.
* **Sehaj Path tracker:** Set a start date, a finish-by date, and/or a daily goal. It calculates *angs* left, *angs* per day needed, and a projected *bhog* date. You can also log your *arambh*, *madh*, and *bhog* hukamnamas (date, *ang*, first line, gurdwara, meaning), and finished paths move into a history log.
* **Banis to learn:** Starts with the 7 Nitnem banis, plus 13 more you can add from a built-in library (Aarti, Aarti Aarta, Sukhmani Sahib, Shabad Hazare, Laavan, and others) or your own custom ones. Each bani is split into parts to tick off as you go.
* **Reading & listening lists:** Keep separate lists for shabads for kirtan to learn and Sikhi books.

### Breaks, calendar and holiday planner
* Add any holiday, long weekend, or free day with its own icon (or add the Vienna 2026/27 school holidays in one tap).
* Tap the date in the top corner for a calendar pop-up where breaks are tinted in their colour with dots for family days and hobby blocks.
* Plan out breaks day by day: name a day, mark it as a family or rest day, and add at most one light hobby block. The Christmas break already has Dec 24, 25, 31, and Jan 1 marked, and if you plan more than half a break, it gently reminds you to leave some space.

### Learn the world
* A "wonder jar" for random questions to look up later, alongside topics that move from *Curious → Exploring → Feels familiar*, each with one tiny next step. Basically, broadens your general knowledge.

### Memory pages and monthly recap
* Once you finish something in 3 different hobbies or projects, a card pops up on the home page asking for missing photos and a few journal notes, then puts together a downloadable JPG scrapbook collage (with a Sikhi section too).
* Monthly recaps show gentle stats for the month and can generate a collage from that month's shelf photos.

### Doomsday trainer
* A small brain game that shows a random date between 1900 and 2099 so you can guess the weekday, then walks through the Doomsday algorithm steps (century anchor, odd+11, nearest doomsday). I added this just because I wanted to learn how to do it in my head.

### Cloud sync
Sign in with the cloud button in the header to sync between phone and computer.
Built with [Supabase](https://supabase.com): email login, one row per user,
protected by row-level security. Data still lives in localStorage first, so the
app works offline and syncs when it's back online.

Setup: run `supabase-setup.sql` in the Supabase SQL editor, then put the project
URL and publishable key in `sync-config.js`.

### Memorising Gurbani
The Sikhi memorise view has optional first-letter prompts and a fade-out mode
that hides more words on each pass.


### Settings and backup
* Choose between light, dark, or match-the-phone themes.
* Export a JSON backup (photos included), copy the backup as text, import from a file or pasted text, or reset everything.

## Credits and sources
* **Gurbani text:** All Gurmukhi text and English translations (Manmohan Singh / Sant Singh Khalsa) come from the open-source *Shabad OS database* under the MIT licence. Big thanks to the Shabad OS team for making this available. The Asa di Vaar order follows the kirtan order (*chhakka* / Asa Mahalla 4 Chhant, then *saloks*, then *pauri*, 24 times, with 59 *saloks* in total).
* **Transliteration:** The Roman transliteration was generated automatically and is only a rough guide. If you're memorising something, please double-check it against a gutka or [SikhiToTheMax](https://sikhitothemax.org).
* **Fonts:** Fraunces, Nunito Sans, and Caveat, all used under the SIL Open Font License.
