---
name: patch-notes-release
description: Commit and ship a change to A Knight's Survival using the repo's "Patch notes:" commit format (NEW / CHANGES / FIXES written for players), bump the ?v= cache versions, and build the Netlify upload with only index.html, .nojekyll, js/, css/ and assets/. Use when committing finished work, writing patch notes, or preparing a deploy.
---

# Patch notes and release

## 1. Before committing

1. Bump the shared `?v=` version in `index.html` if any JS or CSS changed. Every file uses the same string (for example `20261130b` becomes `20261201a`):
   ```bash
   OLD=$(grep -o '?v=[0-9a-z]*' index.html | head -1 | cut -c4-); NEW=20261201a
   sed -i "s/?v=$OLD/?v=$NEW/g" index.html
   ```
2. Run the `verify-game` skill and fix any errors.
3. Update `README.md` if controls, chapters, features or the developer file list changed.

## 2. Commit message format

Every commit on `main` reads like player-facing patch notes:

```
Patch notes: <short, friendly title>

NEW
- <what a player can now do, in plain words>

CHANGES
- <what works differently, with numbers where they help: "level 17 instead of 20">

FIXES
- <what was broken and now works, described by what the player saw>
```

- Leave out a section that has nothing in it. Use `- ` bullets, one line each, and no file or function names. The notes are for players, not developers.
- The title is a phrase like "Smoother, lighter and better balanced" or "A new home and a new crest", not "fix bug".
- Write the message to a file and use `git commit -F msg.txt`, so the line breaks survive.
- Keep any `Co-Authored-By:` trailer the user asks for, after a blank line.

## 3. Deploy

The live game is at https://a-knights-survival.netlify.app (Netlify project `a-knights-survival`). It is **not** linked to GitHub, so pushing does not deploy. Build the upload folder:

```bash
rm -rf /tmp/aks-deploy && mkdir -p /tmp/aks-deploy
cp -r index.html .nojekyll js css assets /tmp/aks-deploy/
( cd /tmp/aks-deploy && zip -qr ../aks-deploy.zip . )
```

Notes, docs, `tools/`, the PDFs and `ASSETS-NEEDED*` stay out. Give the user the folder or zip to drag into Netlify's deploy page. Only upload it yourself if they ask and a Netlify CLI or token is available. Never ship `assets/source/` or `assets/incoming/`: they are git-ignored raw art, and the originals live on the `art-sources` branch.
