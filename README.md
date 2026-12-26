# Felix Freeman Asante

I teach Computing at Faith Kids Academy of Excellence in Accra, and I build the software schools run on.

**Website:** <https://ffasante.netlify.app> (copy: <https://ffasante.pages.dev>)

| App | What it does | Open |
|---|---|---|
| **Sankofa Schools** | A school's records, lessons and report cards in one place | <https://sankofa-schools.netlify.app> |
| **TimeMaster** | School timetables, built in minutes and on every phone | <https://fka-tmaster.netlify.app> |
| **VoxPulse** | Online school elections, counted live and never traced | <https://fka-voxpulse.netlify.app> |
| **LetxCode Apps** | Installs, opens, updates and removes all of them on Windows | [Download](https://github.com/Zilentzoul/freeman-apps/releases/latest/download/LetxCodeApps-setup-x64.exe) |

## This repository

The website itself: one file of content (`content/site.json`), one build script (`scripts/build.mjs`) and no framework, so it keeps working for years with nothing to update. Netlify and Cloudflare Pages both build it from `main` (`node scripts/build.mjs`, output `dist/`).

- Change the words, links or apps: see [EDITING.md](EDITING.md).
- Check before publishing: `npm run check`.
- Everything is served from the site itself: fonts, pictures and videos. No trackers, no outside scripts.

`dist/apps.json` is the list of apps that [LetxCode Apps](https://github.com/Zilentzoul/freeman-apps) reads.
