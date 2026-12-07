# INNOVA Anatomy Atlas

An interactive anatomy atlas with separate male and female views, English and French interface text, an information bank, and a study quiz. A wrong quiz answer can be saved as a two-page PDF flashcard.

## GitHub Pages

This repository contains the source for the GitHub Pages edition. The large female model files are stored as compressed pieces smaller than GitHub's individual-file limit. The included workflow reassembles them, builds a standalone `index.html`, and publishes it to GitHub Pages. The generated HTML and unpacked models are intentionally excluded from Git.

Once the repository is published to GitHub, select **Settings → Pages → Build and deployment → Source: GitHub Actions**. Every subsequent push to `main` runs the publishing workflow.

The site is large because it contains detailed 3D anatomy. Allow time for the first load and use a modern desktop browser. The model download and browser memory needs have not been measured on the target hologram capsule.

## Model attribution

Female model sources and transformation notes are in [MODEL-CREDITS.md](MODEL-CREDITS.md). Review all source terms, including male anatomy source terms, before making the site public.

## Updating from the editable project

Copy the current `forma/` source, `female-catalog.json`, HTML template and export script into the corresponding repository folders. If a female `.glb` changes, regenerate the stored model pieces:

```sh
python tools/package_models.py "C:/Users/soura/Documents/Codex/HA project/Current project/models"
```

The existing editable project and its numbered standalone exports remain separate from this Pages repository.
