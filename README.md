# Register Level

Source for an embedded systems blog. So far it holds the post editor; the site itself is not built yet.

## Editor

A Markdown editor that runs entirely in the browser. It has three views of one file (Write, Blocks and Preview), file attachments and commit messages with co-authors. It does not commit for you: it opens GitHub with the post ready, or gives you a .zip.

```
npm start        # then open http://localhost:8000
```

Drafts are kept in your browser only. Download a .zip of anything important.

| File | What it does |
| --- | --- |
| `editor/core.js` | Reads and edits Markdown, compares versions, writes .zip files. No page code |
| `editor/editor.js` | The page: views, blocks, files, drafts, GitHub hand-off |
| `editor/options.css` | The designs. Baseline is the final one; see `DESIGN.md` |
| `editor/editor.css` | The editor's own layout |
| `editor/sample.js` | The post that opens first. Its C code has not been run on a board |

## Tests

```
npm install
npx playwright install chromium
npm test
```

The zip test also needs Python 3.

## Credits

Design values are based on [PaperMod](https://github.com/adityatelange/hugo-PaperMod) (MIT). Library licences are in `editor/licenses`.
