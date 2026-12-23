# Vannessa Nyang’or — Operations & Systems Portfolio

A bright, static GitHub Pages portfolio. No framework and no build step: every page draws itself from one data file, `site-config.js`.

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Home: hero with the animated AI picture, selected work deck, numbers, stack, lab |
| `projects.html` | Redirects to the project list on the home page (`index.html#library`), keeping any `?cat=` filter |
| `project.html?id=…` | One case study page, drawn from the project's entry |
| `about.html` | About / résumé |
| `studio.html` | Private editor for adding and editing projects (not linked in the main menu) |
| `project-*.html` | Old links, kept as redirects so nothing breaks |

## Add a project

**With Studio (easiest):** open `/studio.html` on the live site, click **+ New project**, fill in the form, then **Publish to GitHub**. Studio asks for a fine-grained GitHub token with *Contents: read and write* on this repo only. The token is never saved.

**By hand:** copy a block in the `projects` list in `site-config.js`, paste it at the end, change the values, commit.

## Project fields

- `id` — unique, lowercase-with-dashes; becomes the link `project.html?id=…`
- `featured: true` — shows in the big “Selected work” deck on the home page (four or five works best)
- `published: false` — hides it everywhere without deleting it
- `metric` — headline number: `{ value, label }` or `{ from, to, label }`
- `cover` — a 1600 × 900 image in the repo root; leave `""` for generated art
- `videoUrl` — any normal YouTube link; leave `""` to show “walkthrough coming soon”
- `repoUrl`, `liveUrl` — GitHub and live demo links

## Pictures

- Hero picture: leave `heroImage: ""` for the built-in animated AI, or set it to your own image file.
- About picture: `profileImage: ""` uses the AI avatar; set it to a file name to use a photo.

## GitHub Pages

Publish the `main` branch from `/ (root)`. All files stay in the repository root.
