# Bare Acts Hub (`bare-acts-hub`)

Clean, icon-first, multi-folder Bare Acts reader for students, hosted free on **GitHub Pages** and powered by **Hugging Face Datasets** (`Bramha1809/bare-acts-db`).

## Folder Structure
- `index.html` — App shell
- `css/` — Modular stylesheets (`variables.css`, `layout.css`, `components.css`, `reader.css`)
- `js/config.js` — Hugging Face dataset URL configuration
- `js/api/hfClient.js` — Fetch & cache layer
- `js/components/` — Sidebar tree, icon grid, search bar, and section reader
- `js/utils/` — Cache & SVG icons

## Setup (3 Steps)
1. Upload the files from `bare-acts-db-starter.zip` to your Hugging Face dataset `Bramha1809/bare-acts-db`.
2. Push all files from this folder to `https://github.com/bramhalab1809/bare-acts-hub`.
3. In GitHub repo **Settings → Pages**, set Source to **Deploy from a branch (`main` / `/root`)**.
