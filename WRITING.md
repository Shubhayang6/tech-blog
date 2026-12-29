# How to write a post

A post is one folder in `content/posts/`. Committing it to `main` publishes it.

```
content/posts/toggle-a-gpio/
  index.md        the post
  images/         pictures it shows
  files/          downloads it links to
```

## With the editor

1. Open <https://shubhayanghosh.com/editor/>.
2. Fill in **Post details**. The folder is named after the title.
3. Write. Use **Write** for Markdown, or **Blocks** to click and add parts.
4. Check **Preview**.
5. Press **Continue on GitHub** and follow the steps there. Fix anything marked "Must fix" first.
6. Press **Commit changes** on GitHub. The post is live a few minutes later.

Drafts are kept only in the browser you write in. Use **More actions > Download .zip** for a safe copy.

## By hand

```
hugo new content posts/my-post/index.md    # makes the folder and the details
npm start                                  # preview at http://localhost:1313, drafts included
```

Delete the `draft: true` line, then commit and push.

## Change or remove a post

- Change: open its `index.md` on GitHub, press the pencil, edit, commit.
- Hide: add `draft: true` to its details. It leaves the site, but stays readable in this public repository.
- Remove: delete the folder.

Keep the folder name after you publish. It is the web address.

## Post details

These lines sit between two `---` lines at the top of the file.

| Line | Needed | Example |
| --- | --- | --- |
| `title` | Yes | `"Toggle a GPIO by writing one register"` |
| `date` | Yes | `2026-12-29` |
| `summary` | Recommended | `"One or two sentences for the post list."` |
| `topics` | Recommended, use one | `["Drivers"]` |
| `tags` | No | `["gpio", "stm32"]` |
| `series`, `part` | No | `["LED from a browser"]`, `1` |
| `board`, `toolchain` | No | `"NUCLEO-F446RE"`, `"gcc 13.2, -O2"` |
| `code` | No | a link to the code on GitHub |
| `lastmod` | No | `2027-01-31`. The "Updated" date. Add it only when the facts change, not for typos |
| `draft` | No | `true` |

Do not repeat the title in the text. Start sections with `##`.

## Make it easy to find and quote

Search engines and AI tools use the same things: a clear title, a direct answer and real detail. There is no trick that replaces them.

**Pick the topic.** Start from something you had to look up, debug or measure. Write down the words you typed into the search box. Search for them. If the web already answers it well, narrow the topic or add your own measurement.

**Write it so it can be found:**

- **Title:** the task or the symptom, plus the part or tool. For example, "STM32F446RE: why a GPIO write does nothing before the clock is enabled". One post, one question.
- **Summary:** the answer, in one or two sentences. Not "In this post".
- **First paragraph under a heading:** answer that heading. Name the register or part instead of writing "it", so the paragraph makes sense on its own.
- **Numbers:** say how you got them. "On [exact part], with [compiler and flags] at [clock], [operation] took [value], measured with [method, number of runs]."
- **Error messages:** paste the text, not only a screenshot.
- **Sources:** link the reference manual or errata, with its revision.
- **Pictures:** say in a sentence what the picture shows.

For anything close to your job, use only public documents and your own boards.

[SEARCH.md](SEARCH.md) covers what to do after you publish.

## Special blocks

Code with a file name:

````
```c {file="led.c"}
int x;
```
````

Register diagram. Each line is bits, name, access, description:

````
```register
name: GPIOA_BSRR
mark: 21, 5
31:16 BR[15:0] w Reset: write 1 to drive low
15:0 BS[15:0] w Set: write 1 to drive high
```
````

Callout (`NOTE`, `TIP`, `IMPORTANT`, `WARNING` or `CAUTION`):

```
> [!WARNING]
> Enable the port clock first.
```

Image with a caption, and a download:

```
![What the picture shows](images/scope.png "The caption")
[Download led.c](files/led.c)
```

## If a post does not appear

Open the **Actions** tab on GitHub. A red run names the file and the problem, such as a missing image. The site keeps showing its last good version until it is fixed.
