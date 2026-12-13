# ErgoLand (formerly Sigmaverse)

*Designed by Michael of Ergo.*

**Your portal to the Ergo universe.** ErgoLand is a directory of the dApps, wallets, explorers, games and tools built on the [Ergo](https://ergoplatform.org) blockchain.

Live at **[ergoland.ergoplatform.com](https://ergoland.ergoplatform.com)** and **[sigmaverse.io](https://sigmaverse.io)**.

Anyone can add or update a project. Everything shown on the site comes from one file, [`projects.json`](projects.json), so adding a project means adding a few lines to it and sending a pull request. You can do it all in your browser on GitHub, with no coding tools needed.

---

## Add your project

### 1. Upload a logo (optional, but recommended)

1. Open the [`logo/project`](logo/project) folder.
2. Click **Add file → Upload files** and upload your logo.
   - **Format:** PNG or SVG
   - **Size:** square, ideally **80×80 px** (PNG), with a transparent background if possible
   - **Name:** lowercase, no spaces, e.g. `myproject.png`
3. GitHub will offer to create a copy of the repository (a "fork") under your account, because you can't change this one directly. Accept, then choose **Create a new branch and start a pull request** and continue. You'll add the project details in the next step, on the same branch.

No logo? Skip this step and the ErgoLand logo is shown instead.

### 2. Add your project to `projects.json`

1. Open [`projects.json`](projects.json) (on your fork, in the branch from step 1 if you uploaded a logo) and click the **pencil icon** to edit.
2. Add an entry for your project. It can go anywhere in the list, because the site sorts projects alphabetically on its own. Copy this template:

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

3. Click **Commit changes**, then **Propose changes**, and open the pull request.

A maintainer will review it, and once it's merged your project appears on the site.

### ⚠️ Watch the commas

`projects.json` must stay valid JSON, or the whole site stops loading:

- Each project is wrapped in `{ }`, and projects are separated by a **comma**.
- The **last** project in the list has **no** comma after it.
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
- When you change `style.css` or `script.js`, bump the `?v=` number on their links in `index.html`, so returning visitors get the new files instead of a cached copy.
