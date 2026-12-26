# Changing the website

Everything people read on the website comes from one file: **`content/site.json`**. You never need to touch the HTML.

## The quick way (on GitHub, from any phone or computer)

1. Open <https://github.com/Zilentzoul/felix-portfolio/blob/main/content/site.json>.
2. Press the pencil (**Edit this file**).
3. Change the words between the quotation marks. Keep the quotation marks and the commas.
4. Press **Commit changes**, then **Commit changes** again.
5. In about a minute both sites rebuild: <https://ffasante.netlify.app> and <https://ffasante.pages.dev>.

If the site does not change, open the repository's **Actions** or Netlify's **Deploys** page: a red mark means the file has a typing mistake (usually a missing comma or quotation mark). Undo the last change and try again.

## What each part does

| In `site.json` | What it changes |
|---|---|
| `person` | Your name, the big headline, the introduction, and the "Open to…" line. `photo`: put a picture in `src/assets/img/` and write its name here, for example `"assets/img/felix.webp"`. Leave `""` for no photo. |
| `contact` | Email, phone, WhatsApp and every social link. **Fill in a handle to show its button; leave `""` to hide it.** Write full links: `"https://www.instagram.com/yourname"`, `"https://www.tiktok.com/@yourname"`, `"https://x.com/yourname"`, `"https://www.youtube.com/@yourname"`, `"https://www.facebook.com/yourname"`, `"https://t.me/yourname"`, `"https://www.snapchat.com/add/yourname"`. |
| `apps` | The apps with Open, Install and Watch buttons. These also appear in **LetxCode Apps** on Windows (through `apps.json`), so a new app here shows up in the Windows app too. |
| `work` | The Work section. Add a project by copying one `{ … }` block, with a comma between blocks. |
| `about` | Your story, skills and languages. |
| `site.launcher` | The LetxCode Apps download link and its size. |

## Adding a new app

Copy the VoxPulse block inside `apps`, give it a new `id` (lower case, no spaces), its name, colour, addresses, and pictures in `src/assets/img/`. For LetxCode Apps to give it a proper icon on the desktop, also add an `.ico` file named `<id>.ico` in `src/assets/img/`.

## Checking a change before it goes live (optional, on a computer with Node)

```
npm run check
```

It rebuilds the site into `dist/` and checks every page: titles, descriptions, links, no outside scripts, and a valid `apps.json`.

## Your own domain later

Buy a domain (for example felixasante.com), then add it in Netlify under **Domain management**, and change `site.url` here to the new address so search engines and link previews use it.

## The hand-drawn pictures

They are made when the site is built (`scripts/sketch.mjs`), so there is nothing to upload. To change one, change its name in `content/site.json` (`art` or `icon`). The names: box, brackets, book, board, camera, care, clock, globe, paper, pencil, school, screen, stall, and the wide ones ballots, registers, timetable. A name that doesn't exist stops the build and says so.

The app screens are in `src/assets/img/` as `<app>-laptop.webp` (1240 x 775) and `<app>-phone.webp` (540 x 1108). Replace a file with one of the same name and size to update it.
