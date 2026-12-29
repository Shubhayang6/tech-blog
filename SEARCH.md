# Being found

What the site does by itself, what you do by hand, and what is not worth doing.

## Once, by hand

1. **Redirect `www`.** In Firebase Hosting, edit `www.shubhayanghosh.com` and redirect it to `shubhayanghosh.com`.
2. **Google Search Console.** Open <https://search.google.com/search-console>, choose **Domain**, and enter `shubhayanghosh.com`. Add the TXT record it shows in Hostinger, with the name `@`. Keep the `hosting-site=` record: Firebase needs it.
3. In Search Console, open **Sitemaps** and submit `https://shubhayanghosh.com/sitemap.xml`.
4. Paste the home page address into the search bar at the top, then press **Request indexing**. Do the same for `/about/` and `/projects/`.
5. If Search Console shows a setting for generative AI features, check that it allows use. Change nothing if it does.
6. **Bing Webmaster Tools.** Open <https://www.bing.com/webmasters> and import the site from Search Console. Its AI report shows when AI answers cite you.
7. **Link the site** from GitHub, LinkedIn, Medium and LeetCode, with the same name and role on each.

## For every post

1. Publish it on this site.
2. In Search Console, paste its address and press **Request indexing**.
3. Share it on LinkedIn: two or three sentences with the main finding, then the link to this site.
4. Wait until Search Console says the post is indexed, then seven more days.
5. On Medium, use **Import a story** with the post's address. Check that the copy names this site as its canonical link, and add "First published on Register Level" with a link.

A canonical link is a hint, not a rule. A copy can still rank above the original, which is why the original goes first.

## After 30 days

Look at Search Console: which pages are indexed, and which searches show them. Low numbers are normal for a new site. Change a title only when the searches show it does not match.

## What the site does by itself

- Gives every page its own title, description and main address.
- Tells search engines who the author is and which profiles are theirs. The facts are in `hugo.toml` and must also be visible on the About page.
- Lists only useful pages in the sitemap. Empty lists, topics with fewer than 3 posts, series with fewer than 2, and tags stay out. They join when posts arrive.
- Allows every search and AI bot (`robots.txt`).
- Runs `tests/seo.test.js` before every publish, and stops if any of this breaks.

## Not worth doing

| Idea | Why not |
| --- | --- |
| `llms.txt`, Markdown copies | Google says its search ignores them |
| FAQ markup | Google stopped showing FAQ results in May 2026 |
| Splitting text for AI, keyword counts | Not needed, and worse to read |
| Changing dates to look fresh | False, and it teaches Google to distrust them |
| Paid links, planted mentions, mass AI posts | Can get the site penalised, under your own name |

Nobody can promise a ranking or a citation. Useful posts do most of the work.
