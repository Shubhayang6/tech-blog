# Register Level

An embedded systems blog: <https://shubhayanghosh.com>. Built with [Hugo](https://gohugo.io), with no server and no tracking.

- **[WRITING.md](WRITING.md)**: how to write and publish a post
- **[SEARCH.md](SEARCH.md)**: being found in Google, Bing and AI tools
- **[DESIGN.md](DESIGN.md)**: colours, type, spacing and components

## Run it

Install [Hugo](https://gohugo.io/installation/) 0.172.1 or later, then:

```
npm start        # http://localhost:1313, drafts included
```

| Folder | What it holds |
| --- | --- |
| `content/` | Posts, projects and the About page |
| `layouts/` | Page templates. `_markup/` draws register diagrams, callouts and code |
| `assets/` | The site's CSS and JavaScript |
| `editor/` | The post editor, served at `/editor/`. It runs in the browser and holds no passwords or keys |
| `tests/` | Text, editor and site tests |

## Tests

```
npm install
npx playwright install chromium
npm test
```

They also need Python 3 and Hugo. Set `HUGO` to its path if it is not on yours.

## Publishing

Every push to `main` builds the site and sends it to Firebase Hosting (`.github/workflows/site.yml`, `firebase.json`). **[HOSTING.md](HOSTING.md)** has the one-time setup.

## Credits

Design values are based on [PaperMod](https://github.com/adityatelange/hugo-PaperMod) (MIT, see `licenses/`). Editor library licences are in `editor/licenses`.
