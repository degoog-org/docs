---
name: degoog-plugin-migration
description: Rebuild an old degoog plugin (index.js) for the new extension system (index.jsx, components, one ctx) without breaking it for anyone who has it installed. Use when asked to migrate, move or update degoog plugins or a degoog store.
---

# Migrate a degoog plugin

You end up with one folder that holds both versions. Older degoog versions and older themes keep getting the old one. Everything else gets the new one. Do one plugin at a time, and finish it before you start the next.

We plan on removing the old system in March 2027. Tell the person that.

## 1. Work out what is old

A folder in `plugins/` with an `index.js`, `index.ts`, `index.mjs` or `index.cjs`, and no `index.jsx` or `index.tsx`, is an old plugin. That is what you migrate.

- Engines, autocomplete, transports, favicon providers and shortcuts keep `index.js`. Leave them.
- A theme is new when its `theme.json` has `"toolkit": 1`. Don't add that unless you are asked to, it switches every plugin to its new version under that theme. When you are asked, follow section 9.
- Ask before you change anything you weren't asked to change.

**Stop and ask** if a plugin exports an `interceptor` or a `tab` separately next to another part, and has no `export const plugin`. The old version has a settings card for each. The new one has a single card, so what was saved for the interceptor or the tab is lost.

A command with a separate `export const slot` is fine. The new card picks up the panel's saved settings, and a panel somebody switched off stays off until they pick a search type in that card. Keep the panel where it was, because on the home page or in the header it shows again. If both old cards had a value for the same setting, the command's counts. A command that was switched off switches the whole new card off, panel included.

## 2. Write down what it does today

You can't compare against something you didn't record. Use a degoog 1.4.0 or newer that you start yourself, with `DEGOOG_DATA_DIR` set to an empty folder, `DEGOOG_PORT` to a free port and `DEGOOG_SETTINGS_PASSWORDS` to a password you pick. **Never point it at anybody's real `data` folder.** Install no real search engines, so nothing you test gets sent to one. Ask the person if you don't know how they run degoog.

**Search the plugin for `process.cwd()` before you start it.** A path built from it ignores `DEGOOG_DATA_DIR` and lands in `data/` wherever degoog starts, so run degoog from a copy made for this test. A `data` folder inside that copy is a fine place for `DEGOOG_DATA_DIR`.

Copy the plugin into `plugins/` there, with anything it depends on, restart, and record:

- each trigger and alias, with and without words after it
- which searches show its panel
- every route, with its answer and status code, also when signed out
- what it says when its server is down or a key is wrong
- all of it in a second language, if it has `locales/`
- how it looks, light and dark

Then save a value in **every** setting, switches included, none of them the default. The new version has to read those.

An empty degoog puts a setup tour over the home page, and it catches every click. Start degoog with `DEGOOG_WIZARD=false` to skip it. To save settings from a script, `POST /api/settings/auth` with `{"password":"..."}` answers a `token`. Send that as the `x-settings-token` header to `POST /api/extensions/<id>/settings`. Every value is a string (`"true"`, `"5"`) or a list of strings. degoog drops other types and still answers ok. `GET /api/extensions` lists the ids.

## 3. Move the old code

Run `degoog-cli --version`.

**0.12.0 or newer**, its betas included, in the store's root:

```
degoog-cli migrate plugins/<name>
```

It moves the old code into `deprecated/`, raises the version and starts `index.draft.jsx`. Read everything it prints. If it leaves a plugin as it was, it says why. Don't force it.

**Older, or not installed:** don't run `migrate` or `doctor` from it. The simplest correct move is no move. Leave every old file where it is and add `index.jsx` next to it. degoog finds both.

To get the same layout as `migrate`, move `index.js` to `deprecated/index.ts`, together with the files only it imports, fix the import paths, and write this as the new `index.js`:

```js
export { default } from "./deprecated/index.ts";
export * from "./deprecated/index.ts";
```

Drop the first line if the old file has no default export, and the second if it has no named ones. Then raise the plugin's version in `package.json`, such as `1.4.1` to `1.5.0`. Don't move anything if the code has `needsAppRestart: true`, `defaultBinding`, `import.meta`, `__dirname` or a computed `import()`.

Either way, `index.js`, `script.js`, `style.css` and `template.html` stay at the top if the plugin has them. An old degoog opens them by name.

**The old version stays in the folder until a degoog release drops the old system**, which we plan for March 2027. Take it out sooner and anybody who never saved the new card loses their panel's settings, and a panel they switched off shows again.

`migrate` also adds a comment like this to the old `index.js`, `script.js` and `style.css`:

```js
/**
 * This file is deprecated, please don't maintain it.
 * It's only here for old degoog versions and old themes, and not for long!
 * The one you want is index.jsx
 *
 * We plan on removing the old extension system in March 2027, this file can go then.
 */
```

## 4. Rebuild it

Read [your first extension](developer-first-extension.md), [showing things](developer-showing-things.md) and the [component list](components/index.md) first. Open the other pages when you get to them.

The draft from `migrate` only has the name, settings and triggers. `execute`, routes and every other function are yours to write, including `init`, `configure`, `isConfigured` and `getFieldOptions`. `isConfigured` goes inside `command` and [gets no `ctx`](developer-settings.md). When it's done, rename it to `index.jsx`, and `index.draft.css` to `index.css`. The draft stylesheet is all of `style.css`, so first move the rules for anything your plugin doesn't draw, such as the page itself, into `page.css`.

A panel's `trigger` gets no `ctx` either. If the old one checked something from `configure`, do that check in `execute` and return `null`.

| Old | New | Read |
| --- | --- | --- |
| `export default { trigger }`, `export const command` | `command` in `export default extension({ ... })` | [first extension](developer-first-extension.md) |
| `export const slot` | `slot` | [panels](developer-panels.md) |
| `export const tab`, `interceptor` | `tab`, `interceptor` | [tabs and hooks](developer-tabs-and-hooks.md) |
| `export const plugin = { id }` | `id`, the same value | [settings](developer-settings.md) |
| `export const searchBarActions`, `middleware` | `searchButtons`, `settingsLogin` | [tabs and hooks](developer-tabs-and-hooks.md) |
| `export const routes` | `routes`, handlers are `(request, ctx)` | [loading more](developer-loading-more.md) |
| things kept by `init` or `configure` | `ctx`, where you use them | [ctx](developer-ctx.md) |
| HTML strings and an escape helper | JSX, which escapes for you | [showing things](developer-showing-things.md) |
| `{{ t:my-command.key }}` | `ctx.t("key")` | [languages](developer-other-languages.md) |
| `template.html`, `ctx.template` | a component of your own | [showing things](developer-showing-things.md) |
| `createCache` | `ctx.useCache` | [ctx](developer-ctx.md) |
| `script.js` | `page.client.jsx`, or a `name.client.jsx` component | [browser code](developer-browser-code.md) |
| `style.css` | `index.css`, and `page.css` for the rest of the page | [own styles](developer-own-styles.md) |
| a typed `/api/plugin/...` address | `ctx.routeUrl(path)`, in the browser `api(path)` | [loading more](developer-loading-more.md) |
| your own cards, rows, tabs, modals, spinners | `Card`, `List`, `Tabs`, `Dialog`, `Grid` and friends | [components](components/index.md) |

Use a component wherever one fits. It follows every theme, so most of your old CSS can go.

## 5. What must not change

- Triggers, aliases and natural language phrases.
- Setting keys and their types.
- The `id` in `export const plugin`, and the `id` of each search button. An `id` written on a command, panel or tab was never read, degoog made its own. Don't carry it over to `extension({ id })`, that loses the saved settings.
- Every route's method, path, answer, status code and sign in check, also the routes your own code never calls. Somebody's script may.
- Every route's rate limit. An old route counts against the owner's limit only with `rateLimit: true`, a new one counts unless it says `rateLimit: false`. **Give every route that didn't have `rateLimit: true` a `rateLimit: false`.** Nothing warns you.
- A route's `doc`. A route without one drops out of [the API docs](developer-loading-more.md).
- The words and every translation. Add keys, don't rename or remove any, the old version reads the same files.
- What it does. A command that answers nothing on purpose still answers nothing.
- People's data. A file the plugin writes keeps its place and shape.

If you find a bug in the old version, copy what it does or ask. Don't fix it quietly.

## 6. Traps we fell into

- **A broken `index.jsx` fails silently.** The old version answers in its place. Search the log for `Failed to load`.
- `ctx.settings` is typed. A switch is `true` or `false`, a number is a number. `settings.x === "true"` is now always false, and `.trim()` on a number throws. It only holds keys that are in `settingsSchema`.
- `configure` still gets the raw strings. Drop it and read `ctx.settings`, unless `isConfigured` needs it.
- `{{ t: }}` shows on the page as typed. Use `ctx.t`.
- `ctx.t("key")` shows the key if the block in `locales/` isn't named after the folder or the `id`. Use the full key then.
- A `name` or `description` in one part's block of `locales/` can rename the whole plugin. Check both in every language.
- Don't add the `command-result` wrapper, degoog does. Forget a `return` and you get nothing, return `null` to show nothing on purpose.
- The new version shows on `/nojs` unless you set `supportsNojs: false`. Set it if the old one didn't show there.
- **Fetch the way the old one did.** What `context?.fetch || fetch` really used depends on where it ran:
  - In a slot, an interceptor or `init`, degoog gave it a `fetch` that goes through the owner's proxy. Use `ctx.fetch` with no options.
  - In a command, a tab or a route, degoog gave it none, so it was plain `fetch` and went direct. For a server the owner runs, use `ctx.fetch` with `{ proxy: false }`. For a public site, use `ctx.fetch` with no options and tell the person it goes through their proxy now.
  - Plain `fetch` on its own stays plain `fetch`. `ctx.fetch` follows the owner's list of allowed hosts, also with `{ proxy: false }`, so tell the person which hosts you moved to it.
- Pictures your server draws go through degoog by themselves. In a `.client` file or in JSON, sign them with `ctx.signProxyUrl`. degoog doesn't fetch pictures from a home network unless the owner allows it, so keep a fallback.
- `index.css` only reaches what your plugin draws. Elements your code adds to the page itself need `page.css`. A warning about class names core has too means pick another name.
- A relative `url()` in `index.css` or `page.css` finds nothing. See [own styles](developer-own-styles.md).
- In a panel, degoog's link colour beats a plain class on your link. Select `a.my-class[href]`.
- A `home` or `header` panel gets one second. Put slow work in a component's `mount`.
- `init` runs once for each version, so a download or a timer in it happens twice. Both versions also have their own variables. Code that writes a file or counts something goes in one file that both import, such as `history.ts` next to `index.jsx`. Changing the old code so it imports that file is fine, even in `deprecated/`.
- Nothing new imports from `deprecated/`, it gets deleted one day. If the new one needs a file that moved there, copy it out.
- When an old version sits next to it, anybody can download a `.js` file that `index.jsx` imports. Call server files `.ts`.
- `onSearch` also runs when a results page opens from a link or a bookmark. An old `submit` listener doesn't. If the old script saves or counts searches, keep its own listeners.
- A `.client` file only imports other `.client` files, and every visitor can read it.
- The browser has no `ctx.settings`. Hand a component the values it needs, or let `page.client.jsx` ask a route of yours for them. Never send all of them, and never a key.
- The server draws `.client` files too. A library that needs `window` is loaded with `await import()` inside `mount`, into a `<div static />`.
- Give `state` a new value, don't change the old one. A `Grid` with `waiting` shows grey cards until it has something inside, so set an empty list when there is nothing to load.
- Never log what somebody searched or typed, or a key.

## 7. Check it

Restart degoog after adding files, then go through your notes again.

- **Compare routes at `/api/plugin/~<folder>/path`.** Without the `~` the old code answers, so you compare it with itself and it passes. A route you forgot to copy also answers at `~`, with the old code, so count them in `index.jsx`.
- **Which version answered?** The new one's HTML has `data-ext="<folder>"`, the old one's doesn't.
- A command: `curl "http://127.0.0.1:<port>/api/command?q=!trigger+words"`
- A panel: `curl -X POST -H "content-type: application/json" -d '{"query":"words"}' http://127.0.0.1:<port>/api/slots`. One with `waitForResults` needs a browser and results, from a made up engine.
- The old version on the same degoog: make `themes/oldlook-theme/theme.json` with `{ "name": "Old look" }`, restart, and pick it under Settings, Themes. It has to answer exactly what you wrote down.
- In a browser: the built in look and the old theme, light and dark, a phone's width, a second language, and `/nojs` if the owner turns it on.
- With 0.12.0, `degoog-cli doctor plugins/<name>`.

## 8. Done when

- [ ] the built in look gets the new version and answers what the old one did
- [ ] the old theme gets the old version, unchanged
- [ ] every setting you saved shows up in the new version
- [ ] no `Failed to load` or warning about this plugin in the log
- [ ] the version in `package.json` went up
- [ ] no old file is missing, and no translation key is gone

Then tell the person what you moved, what looks or behaves differently, what you couldn't test, and that we plan on removing the old system in March 2027. Don't commit or publish unless they ask you to.

## 9. A theme, only when asked

`"toolkit": 1` in `theme.json` makes the theme draw every plugin's new version. The new ones use [components](components/index.md), so rules written for the old markup don't match them.

1. Before you change anything, take screenshots of the theme with the person's plugins: light and dark, a phone's width, and `/nojs` if the owner turns it on.
2. Add `"toolkit": 1`, restart, and compare.
3. Style the components, as [theming plugins](developer-theming-plugins.md) shows. Start those rules with `[data-ext]`.
4. Keep the rules for the old markup. Older degoog ignores `toolkit`, and a plugin that hasn't moved draws the old markup everywhere.
5. Raise the theme's version in `package.json`.

Done when:

- [ ] every plugin they use looks right under the theme, moved or not
- [ ] your results, home and settings pages look as they did
- [ ] no warning about the theme in the log
- [ ] no old rule is gone, and the version went up
