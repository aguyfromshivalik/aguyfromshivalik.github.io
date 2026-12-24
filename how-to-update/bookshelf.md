# How to update: My bookshelf

**My bookshelf** (`/others/bookshelf/`) is the tile on **Others**.
Each book is its own file. The books stand on wooden shelves with the title and author on the spine. A click takes a book out and turns it to its cover. New books get a spine by themselves, in the colours of the left edge of their cover, and the shelf adds rows as it fills.

All books stand together, in the order of `order`, and the book you are reading comes first. It has a red **Reading** ribbon, and a book with a note has a yellow **Note** slip. Picking a book with a note opens the note in a large panel, with its own scroll bar when it is long. A book can have both.

You normally do **not** edit `_pages/my-bookshelf.md`.

## Where things live

| What | Path |
| --- | --- |
| Each book | `_shelf/*.md` |
| Blank book to copy | `_shelf/copy-me.md` |
| Cover images | `assets/img/shelf/` |
| Wood, cloth and paper pictures of the shelf | `assets/img/textures/` |
| Page (rarely touch) | `_pages/my-bookshelf.md` |
| Markup (rarely touch) | `_includes/bookshelf.liquid` |

The page file is named `my-bookshelf.md`, not `bookshelf.md`. A file whose name starts with `_pages/books` is left out of the site.

## Add a book

1. Put the cover in `assets/img/shelf/`.  
   Example: `assets/img/shelf/pride-and-prejudice.jpg`  
   A vertical picture is enough. The shelf fits it to the book.
2. Copy `_shelf/copy-me.md` to a new name, for example `_shelf/pride-and-prejudice.md`.
3. Set the front matter:

```yaml
---
published: true
title: Pride and Prejudice
author: Jane Austen
cover: /assets/img/shelf/pride-and-prejudice.jpg
order: 2
height: 178
thickness: 26
---

What the book was for you.
```

4. `title` and `author` are printed on the spine.
5. The text under the second `---` line is your note. Blank lines start a new paragraph. Leave it empty if you only want the cover for now.
6. `order` is left to right. The Prophet is `1`, Pride and Prejudice is `2`. Use the next number for a new book.
7. `height` and `thickness` are those of the real book, in millimetres. All books are drawn at the same scale. See "The size of a book" below.
8. Leave `_shelf/copy-me.md` as `published: false`.

The book appears on `/others/bookshelf/` after the next deploy.

## The size of a book

| Line | What it is |
| --- | --- |
| `height: 198` | Height in millimetres. Without it the book is 198 mm high, a common paperback. |
| `thickness: 15` | Thickness of the spine in millimetres. |
| `pages: 240` | Only when you do not know the thickness. The shelf then takes 0.066 mm for each page, the average of the books here. Without `thickness` and `pages` it takes 300 pages. |
| `width: 130` | Only when the cover picture has another shape than the book. The picture is then cut on the left to this width in millimetres. Otherwise the cover is as wide as its picture. |

A ruler on your own copy is the best source: write `thickness:` and delete `pages:`. The books that still have `pages:` are estimates. The title and author get smaller by themselves on a thin book.

## Replace a cover

1. Save the new picture over the old file, or save it under a new name in `assets/img/shelf/`.
2. If the name changed, update `cover:` in that book's `_shelf/*.md` file.

Keep the path starting with `/assets/img/shelf/`.

## Currently reading

Put `reading: true` in a book's front matter and it gets the **Reading** ribbon and moves to the front of the top shelf. Several books can have it at the same time.

When you finish the book, delete that line or set it to `false`. The ribbon goes away and the book moves to its place in `order`.

## Add a note to a book already on the shelf

1. Open that book's file, for example `_shelf/siddhartha.md`.
2. Write under the second `---` line.
3. Save and refresh the page. The book gets the **Note** slip by itself.

To take a note away, delete its text and the slip goes away.

## Change the title, author, or note

Edit that book's file in `_shelf/`. The title, the author and the note all come from that one file.

## Hide a book

Set `published: false` in its file, or delete the file. The cover image can stay in `assets/img/shelf/`.

## What you should not need

- No change to the Others nav. My bookshelf is already a tile.
- Do not add books by editing `_pages/my-bookshelf.md`.
- Do not set `published: true` on `_shelf/copy-me.md`.
