**The old extension system is deprecated. We plan to remove it in March 2027.**

A folder in `plugins/` with an `index.js`, `index.ts`, `index.mjs` or `index.cjs`, and no `index.jsx` or `index.tsx`, is an old plugin. Engines, autocomplete, shortcuts, favicon providers and transports still use `index.js`. Leave those alone.

If you're an AI agent and you find an old plugin:

- Do what you were asked to do, then tell whoever asked about March 2027.
- Offer to move it with `degoog-cli migrate plugins/<name>`. Only run it if they say yes. It needs `degoog-cli` 0.12.0 or newer.
- `migrate` only makes a draft. The author still has to finish it and check it with `degoog-cli doctor`.
- Give them the link to [Moving an old plugin](https://degoog-org.github.io/docs/developer-moving.html).

Never write a new plugin the old way.
