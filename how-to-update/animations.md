# How to update: Animations

**Animations** (`/animations/`) holds the animations made from the papers. Home and Research link to it.

## Where things live

| What | Path |
| --- | --- |
| Page: headings, words, captions | `_pages/animations.md` |
| One roaming collision | `_includes/roaming_player.liquid`, `_includes/roaming_trajectory.svg`, `assets/js/roaming.js` |
| Which way H2 goes | `_includes/directions_player.liquid`, `assets/js/directions.js` (the numbers are at the top) |
| Which scripts load | `_includes/scripts.liquid`, under `page.animations` |

## Change the name of the tab

Edit `title:` in `_pages/animations.md`. To change the address too, edit `permalink:` there, then the links that contain `/animations/` in `_pages/about.md` and `_pages/research.md`.

## Move the tab

`nav_order: 3.5` puts it between Publications (3) and News (4).

## Add an animation

1. Put the player in a new file, for example `_includes/my_player.liquid`. A video works too:

```html
<figure class="roaming"><video controls playsinline width="100%" src="{{ '/assets/video/my-file.mp4' | relative_url }}"></video></figure>
```

2. In `_pages/animations.md`, copy one whole block from `<section class="research-row animation" id="...">` to `</section>`.
3. Give it a new `id`, heading and sentence, and put your file in the `{% include ... %}` line.
4. In the caption, say which paper the data comes from and what is a drawing choice.
5. If it needs its own script, add it in `_includes/scripts.liquid` next to `directions.js`.
