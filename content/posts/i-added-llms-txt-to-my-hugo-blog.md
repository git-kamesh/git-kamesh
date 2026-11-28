+++
title = "I Added llms.txt to My Hugo Blog. Here's What I Changed and What Broke."
description = "How I added an llms.txt file to a Hugo blog, plus the SEO fixes that came out of auditing the site: robots, canonicals, meta descriptions and a tags build failure."
date = "2026-11-28"
lastmod = "2026-11-28"
author = "Kamesh Sethupathi"
tags = ["tech", "coding", "ai"]
+++

AI assistants now read websites too. When someone asks a chatbot about a topic, the answer often comes from pages the model could crawl and summarise. So I wanted my blog to say clearly who I am and where the good posts are, in a format a model can read easily.

The format is called `llms.txt`. It is a plain Markdown file at the root of a site: a title, a short summary, and sections of links. The idea is simple, and the proposal is still young, so treat it as a low-cost signal rather than a ranking switch.

## The file

Hugo serves anything in `static/` at the site root, so the file lives at `static/llms.txt`. I wrote it by hand. A blog like this one doesn't change its navigation every week, so a hand-written file is easier to keep accurate than generated output.

The structure is short:

```markdown
# kamesh.work

> Personal blog of Kamesh Sethupathi, a frontend engineer in Bengaluru, India...

## Key pages

- [Home](https://kamesh.work/): all posts, newest first
- [About](https://kamesh.work/about/): background, roles, skills and education
- [RSS feed](https://kamesh.work/index.xml): new posts as they're published

## Popular posts

- [WebPack Loader vs Plugin](https://kamesh.work/posts/webpack-plugin-vs-loader/): the difference between Webpack loaders and plugins
```

## What the SEO audit found

Adding `llms.txt` made me look at the rest of the site's SEO. Most of the fixes were small, and each one came from checking the rendered output rather than the templates.

- **robots.txt blocked the sitemap.** It had a `Disallow` rule on `/sitemap.xml`. Crawlers were being told not to fetch the one file that lists every page. I removed the rule.
- **Meta descriptions were too long.** Descriptions were taking the full post summary. I capped them at 160 characters.
- **Paginated pages all had the same title and canonical.** Page 2 of the list canonicalised to page 1, so search engines were told to ignore everything past the first page. Each paginated page now canonicalises to its own URL and gets a "(page N)" title.
- **The tags pages broke the build.** The taxonomy and term pages failed because a helper assumed a file was present. The helper now handles a missing file, so `/tags` builds again.

Two smaller changes went in alongside them:

- **Analytics only in production.** The analytics script was loading in every build, including local development. It now loads only when `hugo.IsProduction` is true.
- **A visible "Updated" date.** A post shows "Updated" only when it sets `lastmod` in its front matter. No date is ever invented.

## What I'd check on your own site

If you run a Hugo blog, these are the checks I'd make before anything else:

1. Open `/robots.txt` and confirm nothing blocks your sitemap.
2. Pick a paginated list page and view its `<head>`. The canonical should point to that page, not page 1.
3. Check the length of your meta descriptions in the rendered HTML.
4. Build with the tags pages included. Taxonomy pages often fail quietly in a large site.

I haven't measured what the file does for traffic or AI citations yet.
