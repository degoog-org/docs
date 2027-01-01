# Official degoog docs

Official docs for the search aggregator [degoog](https://github.io/degoog-org/degoog)

Learn about how everything works here: https://degoog-org.github.io/docs/

## Run

```sh
npm run build
npm run serve
```

The server defaults to `http://127.0.0.1:4173`. Set `PORT=4174 npm run serve` to use another port, and `HOST=0.0.0.0 npm run serve` to open it from another computer on your network.

## The next version's docs

A push to `main` or `develop` publishes both branches in one Pages site, `main` at https://degoog-org.github.io/docs/ and `develop` at https://degoog-org.github.io/docs/develop/. The `develop` build runs with `DOCS_CHANNEL=develop`, which points its links at `/develop/`, marks every page as the next version and keeps search engines away.

The `github-pages` environment has to allow `develop` to deploy, in the repo's Settings under Environments.

## Editing pages

Add or edit HTML fragments under `src/pages/user/`, `src/pages/developer/` or `src/pages/deprecated/`. Keep page chrome, search, sidebar, scripts, and theme controls out of those fragments; the build script adds the shared shell.

When adding a page, add one entry to `src/data/pages.mjs`. The generated cross-document search index uses the combined list, while each generated page renders only the sidebar section for its active docs mode.

Never edit generated root pages by hand. Update `src/pages/`, `src/data/pages.mjs`, or `assets/`, then run `npm run build`.

`src/pages/deprecated/` holds the docs for the old extension system. The build adds the warning at the top of those pages, so don't write one into a fragment. They have their own sidebar and search, and the way in from the new docs is the box at the top of `developer.html`.

When a page moves, add its old file name to `movedPages` in `src/data/pages.mjs`. The build writes a redirect there, so bookmarks keep working.
