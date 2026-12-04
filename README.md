# RadarSignBridge website

The site for the [RadarSignBridge GitHub organisation](https://github.com/RadarSignBridge), published at [radarsignbridge.github.io](https://radarsignbridge.github.io/).

It shows the organisation's code and research outputs: its repositories, research themes, publications and team. The project itself (aims, community involvement, feedback) is at [radarsignbridge.com](https://radarsignbridge.com/), and this site links there rather than repeating it.

It is a single static page (plain HTML, CSS and JavaScript, no build step). It follows the system light/dark setting and has a toggle that is remembered in `localStorage`.

## Local preview

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

## Files

| Path | Purpose |
| --- | --- |
| `index.html` | All page content |
| `assets/css/site.css` | Styles and the light/dark colour tokens |
| `assets/js/site.js` | Theme toggle, mobile menu, active-section nav, repository list |
| `projects.json` | Optional curation of the repository list |
| `project.html`, `team.html`, `publications.html`, `get-involved.html` | Redirects from the old multi-page site |

## Repositories

The **Repositories** section loads every public repository in the organisation from the GitHub API, so a new public repo appears automatically, newest first, with its description, language, topics and last update. This website's own repo and the `.github` profile repo are hidden through `projects.json`.

Use `projects.json` to control the list. Repos named there come first, in file order, and any field you set overrides the value from GitHub. `"hidden": true` leaves a repo out. If the GitHub API cannot be reached, only the repos in `projects.json` are shown.

```json
{
  "name": "repo-name",
  "url": "https://github.com/RadarSignBridge/repo-name",
  "description": "One sentence on what it is.",
  "status": "Public",
  "language": "Python",
  "tags": ["simulation"]
}
```

## To fill in

`index.html` has `TODO` comments where facts are still to come: publications, and links from each research theme to its repository.
