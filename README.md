# Website update notes

## Preview on this computer

```bash
./preview.sh
```

Then open <http://localhost:4000>. Pages rebuild when you save a file; stop it with Ctrl+C.
Nothing is published until you commit and push.

It uses Ruby 3.3 and ImageMagick from the conda environment `website`. To make that environment on another computer:

```bash
conda create -n website -c conda-forge --override-channels ruby=3.3 imagemagick compilers make
conda run -n website bundle install
```

## Where the design lives

| What | File |
| --- | --- |
| Colours, fonts, layout | `_sass/_site.scss` (colours are at the top) |
| Lithium reaction | drawing and data: `_includes/roaming_trajectory.svg`, playback: `assets/js/roaming.js`, player on Research: `_includes/roaming_player.liquid`, words: `_pages/research.md` |
| One-line summary under a paper | `additional_info = {...},` on one line in `_bibliography/papers.bib` |
| Photo viewer, theme button, menu | `assets/js/site.js` |
| Page templates | `_layouts/`, `_includes/` |

The site began from the [al-folio](https://github.com/alshedivat/al-folio) theme (MIT licence, see `LICENSE`).
Its sample pages and unused libraries are still in the folder but are listed under `exclude:` in `_config.yml`, so they are not published.

These notes are for editing this site in the repo. They are **not** part of the public website (`how-to-update/` and this file are Jekyll-excluded).

## Start here

Full overview of the main pages and how to change them:

**→ [how-to-update/README.md](how-to-update/README.md)**

## Quick links

| Topic | Guide |
| --- | --- |
| Home, news, publications, research, nav, social, deploy | [how-to-update/README.md](how-to-update/README.md) |
| Memories photos | [how-to-update/memories.md](how-to-update/memories.md) |
| Journal covers on Home | [how-to-update/journal_covers.md](how-to-update/journal_covers.md) |

## One-line reminders

- **Home intro / photo:** `_pages/about.md` + `assets/img/profile_pic.jpg`
- **News:** `_news/*.md`
- **Papers:** `_bibliography/papers.bib` (+ optional `preview` images in `assets/img/publication_preview/`)
- **Research text:** `_pages/research.md`
- **Social icons:** `_data/socials.yml`
