# Design

The look of the site and the rules behind it. If this file and `site/styles.css` disagree, `styles.css` is right and this file is out of date.

## Principles

1. **Reading first.** Chapters are set for long reading: body text at about 16.5 px, lines capped at 72 characters, serif headings. Tables may use the full width.
2. **Numbers and tables over decoration.** Long explanations sit behind `?` buttons in reference pages, not in the way.
3. **One accent colour, indigo.** It marks links, pressed controls, primary buttons and highlighted numbers. Green, amber and red are only for states (fits, needs care, does not fit).
4. **Warm paper, dark ink, thin rules.** Lines separate sections, not boxes. Only floating things have shadows: menus, tooltips and dialogs.
5. **Colour is never the only cue.** Every coloured tag also carries a word, and most carry a tooltip.
6. **Local only.** System fonts; nothing loaded from the internet.
7. **Every view is a link.** The address holds the page, the chapter, filters and any open record.

## Colours

All colours are tokens on `:root` in `site/styles.css`; components use the tokens. Each dark value is written twice, under `@media (prefers-color-scheme: dark)` for the Auto theme and under `:root[data-theme="dark"]` for Dark. **A change to a dark colour must be made in both places.**

| Token | Light | Dark | Used for |
|---|---|---|---|
| `--bg` | `#fdfcf8` | `#161511` | the page, menus, dialogs |
| `--bg-sunk` | `#f4f2ec` | `#1f1e19` | hovered rows, code |
| `--ink-1` to `--ink-4` | `#1d1b16` to `#6b6a66` | `#f2efe6` to `#9b978b` | body text down to second lines and ids |
| `--rule-strong`, `--rule`, `--rule-mid` | `#1d1b16`, `#dad7cb`, `#c7c3b2` | `#d9d5c8`, `#34322b`, `#4a463c` | heading rules, row lines, control edges |
| `--accent`, `--accent-ink`, `--accent-soft` | `#3923c7`, `#3923c7`, `#efecf4` | `#6b57f0`, `#a89dff`, `#221e33` | fills, accent text and links, tints |
| `--ok`, `--warn`, `--bad` (and `-bg`) | `#1f7a4d`, `#8a5a00`, `#a3231c` | `#6fd19c`, `#f0c45c`, `#ff9d94` | states only |

Text contrast against the page is at least 4.5:1 for every ink token in both themes.

## Type

| Stack | Used for |
|---|---|
| `--font-serif` (Iowan Old Style, Palatino, Georgia) | page and chapter titles, section headings, big numbers, the contents list |
| `--font-sans` (system UI, then Devanagari fonts) | everything else |
| `--font-mono` (system monospace) | labels in capitals, table heads, numbers in tables, tags, code |

Devanagari fonts (Kohinoor Devanagari, Noto Sans Devanagari, Nirmala UI, Mangal) are in every stack, so Hindi renders well on every platform.

## Layout

- Content up to 1,480 px wide, centred, with a 48 px gutter (24 px below 1,024 px, 16 px below 600 px).
- A sticky top bar: the title, the section tabs (scrolling sideways on narrow screens), the date of the data, More, and the theme button.
- Chapters: a breadcrumb, the title, "On this page" links when there are three or more sections, the prose, then previous and next.
- Checked at 375 px wide with no sideways scrolling.

## Components

| Component | Classes | Notes |
|---|---|---|
| Page title | `.h1row`, `.h1` | Serif title; a muted note and a `?` beside it |
| Section heading | `.h2`, `.aside` | Serif over a strong rule; an aside in mono capitals at the right |
| Number cards | `.kpis`, `.kpi` | A strong rule on top; label, big serif value, mono second line; a value can link to its table |
| Table | `.tbl` with `.compact`, `.kv`, `.sticky1` | Lines between rows only; mono capital heads; right-aligned numbers; sortable heads show arrows |
| Filters | `.chips`, `.chip`, `.seg` | Round chips toggle filters; a segmented control switches views |
| Tags | `.tag` with `.ok`, `.warn`, `.bad`, `.acc`, `.l` | Mono capitals in a thin box; `.l` for longer, normal-case text |
| Notes | `.note`, `.note.bad` | An amber or red bar with a tint, for warnings that must be seen |
| Prose | `.prose` | Chapter typography, including the first block quote as the summary and checklists |
| Contents | `.toc`, `.hero` | The chapter list with numbers, summaries and reading times |
| Dialog | `dialog` | The browser's own modal, for every record's details |
| Tooltip | `.tip` | Dark on light and light on dark; opens on hover and on keyboard focus |

## Behaviour

- Tooltips come from any element with `data-tip`, on hover and on keyboard focus; Escape or scrolling hides them.
- `/` or Ctrl+K (Cmd+K on Mac) opens search; arrow keys and Enter choose a result.
- A filter change rewrites the address without a new history step; a new page starts at the top.
- Focus shows a 2 px accent ring for keyboard users only. A skip link jumps to the content.
- Nothing animates.
