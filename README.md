# Electrical Engineering Portfolio

Static electrical engineering portfolio with a fixed oscilloscope frame, static project sketches, and a Unity-rendered electronics lab with a slow dolly loop. The generated HTML contains the full portfolio and works when opened directly from disk.

## Files

- `index.template.html` and `render_page.py` — page template and renderer
- `index.html` — generated website
- `assets/style.css` — theme and responsive styling
- `assets/instrument.js` — scroll parallax, playback controls, and project drawings
- `assets/bench/` — 24-second H.264 lab loops and WebP posters for desktop and mobile
- `portfolio.json` — editable site content
- `site_data.js` — generated data for the browser
- `edit_portfolio.py` — local graphical content manager
- `build_data.py` — validates the data and rebuilds the page and site data
- `publish.sh` — initial repository creation, Git push, GitHub Pages setup, and later updates

## Edit content locally

On macOS, open a terminal in the project folder and run:

```bash
python3 edit_portfolio.py
```

Use the Profile, Projects, and Professional Links tabs. Select an item, edit its fields, and choose **Apply Item Changes** or **Save Changes**. Saving regenerates `index.html` and `site_data.js`. The project editor accepts an optional thumbnail path or URL, alternative text, and category. Empty professional link URLs are hidden from the public site. Projects can have both a primary URL and a source URL. Links open in a new browser tab.

You can alternatively edit `portfolio.json` manually and run:

```bash
python3 build_data.py
```

Open `index.html` directly to preview the generated static page. Bundled visuals require no network connection. The header control pauses background playback. Reduced-motion and data-saving settings start with the still image when supported. The graphical editor requires a Python installation with Tkinter.

## Publish with GitHub Pages

Requirements: `git`, Python 3, and GitHub CLI (`gh`) installed. Authenticate once with `gh auth login`. The GitHub account must have permission to create repositories and enable Pages.

From the portfolio directory:

```bash
bash publish.sh
```

The first run creates a **public** repository named `EE_Portfolio` under the GitHub CLI authenticated account if it does not already exist, commits files, pushes the `main` branch, and enables GitHub Pages from the repository root. Subsequent runs commit only changes and push to the **same repository**. The script refuses to overwrite an unrelated `origin` repository.

The site URL is `https://USERNAME.github.io/EE_Portfolio/` after GitHub completes deployment. Each run can create a new Git commit, but not a new fork or repository.

## Notes

- Update the display name and About text in the editor before publishing.
- Add actual LinkedIn and YouTube URLs when available. The placeholders are hidden until configured.
- Do not store secrets or private information in `portfolio.json`: it is published to a public repository.
- GitHub Pages serves static files; the editor runs locally, not on the public website.
