# ErgoLand (formerly Sigmaverse)

*Designed by Michael of Ergo.*

**Your portal to the Ergo universe.** ErgoLand is a directory of the dApps, wallets, explorers, games and tools built on the [Ergo](https://ergoplatform.org) blockchain.

Live at **[ergoland.ergoplatform.com](https://ergoland.ergoplatform.com)** and **[sigmaverse.io](https://sigmaverse.io)**.

Anyone can add or update a project. Everything shown on the site comes from one file, [`projects.json`](projects.json), so adding a project means adding a few lines to it and sending a pull request. You can do it all in your browser on GitHub, with no coding tools needed.

---

## Add your project

There's an illustrated version of this guide on the site: **[Add your dApp](https://ergoland.ergoplatform.com/add-dapp.html)**.

You'll need a free [GitHub account](https://github.com/signup).

### 1. Prepare a logo (optional, but recommended)

- **Format:** PNG or SVG
- **Size:** square, ideally **80×80 px** (PNG), with a transparent background if possible
- **Name:** lowercase, no spaces, e.g. `myproject.png`

No logo? Skip it and the ErgoLand logo is shown instead.

### 2. Submit it on GitHub

1. Click **Fork** at the top of this page, then **Create fork**. This makes your own copy to edit.
2. In your fork, open the [`logo/project`](logo/project) folder, click **Add file → Upload files**, drag in your logo, and press **Commit changes**. (Skip if you have no logo.)
3. Go back to your fork's main page, open [`projects.json`](projects.json), and click the **pencil icon** to edit it.
4. Paste your entry right after the opening `[` on the first line. The site sorts projects alphabetically on its own, so the position doesn't matter. Copy this template:

   ```json
   {
     "name": "My Project",
     "description": "One or two sentences about what your project does.",
     "websiteLink": "https://myproject.com",
     "githubLink": "https://github.com/me/myproject",
     "logo": "logo/project/myproject.png",
     "category": "DApp"
   },
   ```

5. Press **Commit changes**.
6. On your fork's main page, click **Contribute → Open pull request**, review your changes, and press **Create pull request**.

A maintainer will review it, and once it's merged your project appears on the site.

### ⚠️ Watch the commas

`projects.json` must stay valid JSON, or the whole site stops loading:

- Each project is wrapped in `{ }`, and projects are separated by a **comma**.
- The **last** project in the list has **no** comma after it. Pasting your entry at the top, as in step 4, keeps this right automatically.
- Text goes in `"double quotes"`; use `null` (no quotes) for an empty value.

If you're unsure, paste the whole file into [jsonlint.com](https://jsonlint.com) before committing.

---

## Fields

| Field | Required | What to put |
|---|---|---|
| `name` | Yes | Your project's name. |
| `description` | Yes | One or two sentences, plain text. |
| `category` | Yes | One of the categories below, spelled **exactly** as shown. |
| `websiteLink` | No | Full URL starting with `https://`, or `null`. Shown as a 🌐 icon. |
| `githubLink` | No | Your main repository URL, or `null`. Shown as a GitHub icon. |
| `githubLink2` | No | A second repository, if you have one. Leave the line out if not. |
| `logo` | No | Path to your uploaded logo, e.g. `logo/project/myproject.png`, or `null`. |
| `publish` | No | Set to `false` to hide a project without deleting it. Leave the line out otherwise. |

### Categories

Each category is a filter button on the site, in this order:

`DApp` · `Mosaik` · `Discover` · `Explorer` · `Wallet` · `OnRamp/Swap` · `Game` · `Mine` · `Tool` · `Dev` · `Archive`

Use **`Archive`** for projects that are no longer maintained or online.

A project with a category that isn't in this list won't appear on the site. New categories are added to [`sort.json`](sort.json) by the maintainers, so suggest one in your pull request if nothing fits.

---

## Update or remove a project

- **Update:** edit your project's entry in [`projects.json`](projects.json) the same way and open a pull request.
- **Project shut down?** Change its `category` to `"Archive"` rather than deleting it.
- **Hide it:** add `"publish": false` to the entry.
- **Spotted something out of date on someone else's project?** The same steps work: edit the entry and say what changed in your pull request.

---

## Preview locally (optional)

The site is plain HTML, CSS and JavaScript with no build step. To check your changes before opening a pull request:

```bash
git clone https://github.com/andrehafner/ergoland
cd ergoland
python3 -m http.server 8000
```

Then open <http://localhost:8000>. The page has to be served this way, because opening `index.html` directly from disk won't load the project list.

---

## For maintainers

- The site is served as static files from a clone of `main` on the web server. To publish merged changes, run `git pull` in that folder (`/var/www/ergoland`).
- **Featured projects.** [`featured.json`](featured.json) is a short list of project names, in the order they are shown. Those projects get the first tab on this site ("Featured") and a small badge on their cards, and [ergoplatform.org](https://ergoplatform.org/en/services/) lists them on its "Popular services" page, which re-reads the file about every 30 minutes. Write a name exactly as in `projects.json`; when two projects share a name, use `{"name": "ErgoDEX", "websiteLink": "https://ergodex.io"}` instead. Keep it to a handful (ergoplatform.org shows at most 12), and only projects with an `https://` website. Archived projects are skipped.
- When you change `style.css` or `script.js`, bump the `?v=` number on their links in `index.html`, so returning visitors get the new files instead of a cached copy.
