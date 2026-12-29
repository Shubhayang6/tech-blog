# Design System: Register Level (working title)

A monochrome, reading-first design for an embedded systems blog.

**Status:** final. This is the **Baseline** design, chosen from five options on 29 December 2026.
**Reference:** built on PaperMod, the open-source Hugo theme behind Lilian Weng's blog Lil'Log.

---

## 1. Principles

1. **No accent colour.** Hierarchy comes from size, weight and spacing.
2. **Text first.** One column, 720px wide, no sidebar.
3. **Links are underlined.** With no colour, the underline is the signal.
4. **Lines, not boxes.** Use 1px rules to separate things. No shadows, no gradients.
5. **Colour only inside diagrams and photos**, and only when it carries meaning.
6. **Every control has a visible edge or label.** Decorative rules may be faint; control borders may not.

---

## 2. Tokens

Use the variables everywhere, never raw colour values.

```css
:root {
  /* colour: light */
  --theme: #ffffff;          /* page background */
  --entry: #ffffff;          /* menus and dialogs */
  --primary: #1e1e1e;        /* headings, article text, filled buttons */
  --content: #1e1e1e;        /* article text */
  --secondary: #6a6a6a;      /* summaries, dates, captions */
  --tertiary: #c6c6ca;       /* unfilled progress ticks: never text */
  --border: #e8e8e8;         /* decorative rules only */
  --control: #858589;        /* edges of buttons, inputs, callouts, register cells */
  --code-bg: #f4f4f5;        /* inline code, hover fill */
  --code-block-bg: #1c1d21;  /* code blocks: dark in both modes */
  --code-text: #d5d5d6;
  --code-keyword: #ffffff;
  --code-comment: #a3a3a8;

  /* layout */
  --main-width: 720px;
  --nav-width: 720px;
  --header-height: 60px;
  --gap: 24px;
  --radius: 8px;
  --radius-control: 6px;

  /* type */
  --font-body: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    "Helvetica Neue", sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas,
    "Liberation Mono", monospace;

  color-scheme: light;
}

:root[data-theme="dark"] {
  --theme: #1d1e20;
  --entry: #2a2a2e;
  --primary: #dadadb;
  --content: #dadadb;
  --secondary: #a5a5aa;
  --tertiary: #55555b;
  --border: #38383d;
  --control: #808086;
  --code-bg: #2e2e33;
  --code-block-bg: #151618;
  color-scheme: dark;
}

@media (max-width: 760px) {
  :root { --gap: 16px; }
}
```

### Contrast (calculated)

WCAG AA needs 4.5:1 for text and 3:1 for the edges of controls.

| Pair | Light | Dark |
|---|---:|---:|
| `--primary` on the page | 16.7 | 11.9 |
| `--primary` on `--code-bg` | 15.2 | 9.7 |
| `--secondary` on the page | 5.4 | 6.8 |
| `--secondary` on `--code-bg` | 4.9 | 5.5 |
| `--control` on the page | 3.7 | 4.2 |
| `--code-text` on code blocks | 11.5 | 12.3 |
| `--code-comment` on code blocks | 6.7 | 7.2 |

`--border` and `--tertiary` are too faint for text or for the only edge of a control.

---

## 3. Typography

System fonts only, so there is nothing to download.

| Element | Size | Weight | Line height | Letter spacing |
|---|---|---|---|---|
| Post title, page title | 40px | 700 | 1.15 | -0.022em |
| H2 | 28px | 650 | 1.2 | -0.018em |
| H3 | 1.15em (about 21px) | 650 | 1.3 | normal |
| Post title in a list | 21px | 650 | 1.3 | -0.012em |
| Article text | 18px | 400 | 1.6 | normal |
| Summary in a list | 16px | 400 | 1.5 | normal |
| Table | 15px | 400 | 22px | normal |
| Logo | 17px | 650 | 20px | -0.012em |
| Nav link | 14px | 400, active 600 | 20px | normal |
| Meta, captions | 14px | 400 | 20px | normal |
| Topic, date, file name, site footer | 13px | 400 | 20px | normal |
| Code block | 14px mono | 400 | 1.6 | normal |
| Inline code | 0.86em mono | 400 | inherits | normal |

**Phone (760px and below):** page title 32px. Article text stays 18px.

Use H2 and H3 in posts. If you need H4 often, split the post.

---

## 4. Spacing

| Where | Value |
|---|---|
| Page side padding | `--gap` |
| Above the page title | 56px, 28px on phones |
| Between paragraphs, lists, figures | 1.15em |
| Around H2 | 1.7em above, 0.7em below |
| Post list row | 22px above and below |
| Test setup to first paragraph | 32px |
| Between list items | 0.25em |

---

## 5. Components

### Header
- 60px tall, 720px wide so it lines up with the text, stays at the top while you scroll
- Logo text on the left; then the menu: **Posts, Series, Projects, About**
- Tools on the right: Search, light/dark, Aa (reading settings). Never more than these three
- Active link: weight 600 and `--primary`; the others are `--secondary`
- On phones the menu moves to its own row

### Reading progress (signature detail)
- 32 ticks under the header on post pages, one for each bit of a register
- Ticks fill from left to right as you read: `--tertiary` to `--primary`
- Decorative, so it is hidden from screen readers

### Post list
- Rows, not cards, separated by 1px `--border` rules
- Title on the left, topic on the right; summary, then date and reading time below
- The whole row is clickable; on hover the title gets an underline

### Article header
- Order: breadcrumb, title, one-line summary, meta, series line
- Meta: date, reading time, GitHub link

### Table of contents
- Collapsible box above the article, closed by default, 1px `--control` border, `--radius`

### Links
- In articles: text colour, 1px underline in `--control`, 0.25em offset; full colour on hover
- In nav and lists: no underline at rest

### Code
- Inline: `--code-bg` fill, 4px corners
- Block: `--code-block-bg` fill, `--radius`, 16px padding, long lines scroll sideways and never wrap
- File name above on the left, Copy button above on the right, always visible

| Syntax | Style |
|---|---|
| Keywords, types | `--code-keyword`, weight 650 |
| Normal code, strings, numbers | `--code-text` |
| Comments | `--code-comment`, italic |

### Table
- Horizontal rules only, 10px 12px padding, small grey column heads
- First column left-aligned, numbers right-aligned with `font-variant-numeric: tabular-nums`
- Wide tables scroll sideways inside their own box

### Buttons
- 1px `--control` border, `--radius-control`, 14px, weight 500; hover fills with `--code-bg`
- One filled button (`--primary` with `--theme` text) per page at most

### Previous and next links
- Two boxes side by side, stacked on phones, with a small label above each title

### Search and commands
- Opens with Cmd-K, Ctrl-K or `/`, and from the Search button
- Dialog up to 600px wide, 14px corners; the selected row is inverted
- Full screen on phones

### Reading settings (Aa)
- Text size in four steps, System / Light / Dark, Focus mode, Keyboard shortcuts
- Focus mode hides everything except the article. A visible Exit button stays, and Esc also exits

### Footer
- Centred, 13px `--secondary`, underlined links

---

## 6. Components for an embedded blog

### Test setup
Near the top of every hands-on post, between two rules, always open.

```
Board      <board name, not only the chip>
Toolchain  <compiler and version>
Code       <repo link and commit>
```

### Register diagram
- Two rows of 16 bits, highest bit top left, so a reset bit sits above its set bit
- 48px cells with 1px `--control` edges; bit number above the name
- Bits that matter are inverted: `--primary` fill, `--theme` text
- On phones, rows of 8, so nothing has to scroll

### Callout
- Text between two `--control` rules, with an icon and a label
- Note, Tip and Important use 1px rules; Warning and Caution get a 3px `--primary` rule on top

### Results table
Every benchmark uses the same columns: **Version, Flash, RAM, Cycles, Time**. Make the best row bold; do not colour it. Say which clock speed and compiler flags were used.

### Series line
In the article header: "Part 1 of 3 · Control an LED from a browser".

---

## 7. Page layouts

| Page | Layout |
|---|---|
| Home | Name, one line, social icons, then the post list |
| Section | Title, one-line description, post list |
| Post | Header, contents, setup, article, previous and next |
| Series | Title, numbered list of parts |
| Projects | Rows with name, problem solved, key result, repo link |
| About | Short bio, skills, resume and LinkedIn links |

All six pages, plus the 404 page, are built in `layouts/` with the styles in `assets/css/site.css`. `tests/site.test.js` checks them at 1360, 390 and 320px.

---

## 8. Accessibility

- Visible focus on everything: `outline: 2px solid var(--primary); outline-offset: 2px`
- Tap targets at least 44px on phones
- No movement when `prefers-reduced-motion` is set
- First visit follows the system light or dark setting; the choice is then remembered
- Single-key shortcuts can be turned off and never fire while typing
- One H1 per page, no skipped heading levels, alt text on every image that is not decoration

---

## 9. Do and don't

| Do | Don't |
|---|---|
| Use weight and size for emphasis | Add an accent colour |
| Keep text within 720px | Add a sidebar |
| Separate with 1px rules | Use shadows, gradients or cards |
| Let images explain something | Add stock photos |
| Use `--control` for button and input edges | Use `--border` for them |

---

## 10. Credit

Base values come from [PaperMod](https://github.com/adityatelange/hugo-PaperMod), MIT License,
Copyright (c) 2020 nanxiaobei and adityatelange, Copyright (c) 2021-2026 adityatelange.

If you copy PaperMod's CSS into the site, keep its copyright and licence text in the repo. Use your own name, logo and words, not Lil'Log's.
