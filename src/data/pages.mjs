export const siteUrl = "https://degoog-org.github.io/docs/";

export const userPages = [
  {
    file: "index.html",
    title: "Degoog Docs",
    navTitle: "Overview",
    icon: "fa-book-open",
    source: "src/pages/user/overview.html",
    description: "What Degoog is, how the pieces fit together, and where to go next."
  },
  {
    file: "getting-started.html",
    title: "Getting Started - Degoog Docs",
    navTitle: "Getting started",
    icon: "fa-compass",
    source: "src/pages/user/getting-started.html",
    description: "Run Degoog, get through the setup wizard, and make it your browser's search engine."
  },
  {
    file: "using-search.html",
    title: "Using Search - Degoog Docs",
    navTitle: "Using search",
    icon: "fa-magnifying-glass",
    source: "src/pages/user/using-search.html",
    description: "Tabs, filters, autocomplete, result actions, and keyboard shortcuts."
  },
  {
    file: "bangs-and-commands.html",
    title: "Bangs and Commands - Degoog Docs",
    navTitle: "Bangs & commands",
    icon: "fa-terminal",
    source: "src/pages/user/bangs-and-commands.html",
    description: "Bang syntax, the built-in commands, engine shortcuts, and aliases."
  },
  {
    file: "tips-and-tricks.html",
    title: "Tips and Tricks - Degoog Docs",
    navTitle: "Tips & tricks",
    icon: "fa-lightbulb",
    source: "src/pages/user/tips-and-tricks.html",
    description: "Known engine quirks and the transports that work around them."
  },
  {
    file: "settings.html",
    title: "Settings - Degoog Docs",
    navTitle: "Settings",
    icon: "fa-sliders",
    source: "src/pages/user/settings.html",
    description: "How the settings page is laid out, who it belongs to, and what General does."
  },
  {
    file: "engines-providers.html",
    title: "Engines, Autocomplete and Transports - Degoog Docs",
    navTitle: "Engines & providers",
    icon: "fa-bolt",
    source: "src/pages/user/engines-providers.html",
    description: "Search engines, autocomplete providers, favicon providers, transports, and the compatibility layers."
  },
  {
    file: "plugins-themes-store.html",
    title: "Store and Extensions - Degoog Docs",
    navTitle: "Store & extensions",
    icon: "fa-store",
    source: "src/pages/user/plugins-themes-store.html",
    description: "Add repositories, install extensions, keep them updated, and stay safe."
  },
  {
    file: "server-settings.html",
    title: "Server Settings - Degoog Docs",
    navTitle: "Server settings",
    icon: "fa-server",
    source: "src/pages/user/server-settings.html",
    description: "Presets, rate limits, bot control, proxies, domain rules, cache, and the API key."
  },
  {
    file: "nojs.html",
    title: "The No-JS Page - Degoog Docs",
    navTitle: "No-JS page",
    icon: "fa-file-code",
    source: "src/pages/user/nojs.html",
    description: "A script-free search page at /nojs, what it costs, and how to put it behind a proxy."
  },
  {
    file: "indexer.html",
    title: "The Indexer - Degoog Docs",
    navTitle: "Indexer",
    icon: "fa-database",
    source: "src/pages/user/indexer.html",
    description: "Remember the results you actually see and resurface them later."
  },
  {
    file: "api.html",
    title: "API Reference - Degoog Docs",
    navTitle: "API",
    icon: "fa-code",
    source: "src/pages/user/api.html",
    description: "HTTP endpoints for search, suggestions, extensions, and OpenSearch."
  },
  {
    file: "environment-variables.html",
    title: "Environment Variables - Degoog Docs",
    navTitle: "Environment variables",
    icon: "fa-lock",
    source: "src/pages/user/environment-variables.html",
    description: "Everything you can only configure before Degoog starts."
  },
  {
    file: "troubleshooting.html",
    title: "Troubleshooting - Degoog Docs",
    navTitle: "Troubleshooting",
    icon: "fa-wrench",
    source: "src/pages/user/troubleshooting.html",
    description: "What to check when search, settings, extensions, or access misbehave."
  },
  {
    file: "faq.html",
    title: "FAQ - Degoog Docs",
    navTitle: "FAQ",
    icon: "fa-circle-question",
    source: "src/pages/user/faq.html",
    description: "Short answers to the questions people actually ask."
  }
];

export const developerPages = [
  {
    file: "developer.html",
    title: "Extension Development - Degoog Docs",
    navTitle: "Start here",
    icon: "fa-puzzle-piece",
    source: "src/pages/developer/start.html",
    description: "The new extension system, and the order to learn it in.",
    newSystem: true
  },
  {
    file: "developer-first-extension.html",
    title: "Your First Extension - Degoog Docs",
    navTitle: "Your first extension",
    icon: "fa-seedling",
    source: "src/pages/developer/first-extension.html",
    description: "Write one command in one file and see it answer.",
    newSystem: true
  },
  {
    file: "developer-showing-things.html",
    title: "Showing Things - Degoog Docs",
    navTitle: "Showing things",
    icon: "fa-shapes",
    source: "src/pages/developer/showing-things.html",
    description: "The components an extension comes with, and when plain HTML is enough.",
    newSystem: true
  },
  {
    file: "developer-settings.html",
    title: "Extension Settings - Degoog Docs",
    navTitle: "Settings",
    icon: "fa-sliders",
    source: "src/pages/developer/settings.html",
    description: "Declare a settings field once and read it with the right type.",
    newSystem: true
  },
  {
    file: "developer-own-styles.html",
    title: "Your Own Styles - Degoog Docs",
    navTitle: "Your own styles",
    icon: "fa-paintbrush",
    source: "src/pages/developer/own-styles.html",
    description: "Add CSS to your extension with index.css and page.css.",
    newSystem: true
  },
  {
    file: "developer-browser-code.html",
    title: "Code in the Browser - Degoog Docs",
    navTitle: "Code in the browser",
    icon: "fa-window-maximize",
    source: "src/pages/developer/browser-code.html",
    description: "Run code in the visitor's browser with page.client.jsx.",
    newSystem: true
  },
  {
    file: "developer-other-languages.html",
    title: "Other Languages - Degoog Docs",
    navTitle: "Other languages",
    icon: "fa-globe",
    source: "src/pages/developer/other-languages.html",
    description: "Translate your extension with locales/ and ctx.t.",
    newSystem: true
  },
  {
    file: "developer-panels.html",
    title: "Panels Around the Results - Degoog Docs",
    navTitle: "Panels",
    icon: "fa-table-columns",
    source: "src/pages/developer/panels.html",
    description: "Put a panel on the results page with a slot.",
    newSystem: true
  },
  {
    file: "developer-loading-more.html",
    title: "Loading More - Degoog Docs",
    navTitle: "Loading more",
    icon: "fa-rotate",
    source: "src/pages/developer/loading-more.html",
    description: "A button that fetches from your own route, with a component that runs in the browser.",
    newSystem: true
  },
  {
    file: "developer-images.html",
    title: "Images and Privacy - Degoog Docs",
    navTitle: "Images and privacy",
    icon: "fa-image",
    source: "src/pages/developer/images.html",
    description: "Show remote pictures without giving away the visitor's IP.",
    newSystem: true
  },
  {
    file: "developer-without-javascript.html",
    title: "Without JavaScript - Degoog Docs",
    navTitle: "Without JavaScript",
    icon: "fa-code",
    source: "src/pages/developer/without-javascript.html",
    description: "What your extension shows on the no-JS page.",
    newSystem: true
  },
  {
    file: "developer-tabs-and-hooks.html",
    title: "Tabs and Other Hooks - Degoog Docs",
    navTitle: "Tabs and other hooks",
    icon: "fa-layer-group",
    source: "src/pages/developer/tabs-and-hooks.html",
    description: "Search tabs, interceptors, search bar buttons and a login for Settings.",
    newSystem: true
  },
  {
    file: "developer-publishing.html",
    title: "Check and Publish - Degoog Docs",
    navTitle: "Check and publish",
    icon: "fa-box-open",
    source: "src/pages/developer/publishing.html",
    description: "Check a plugin with degoog-cli and put it in a store.",
    newSystem: true
  },
  {
    file: "developer-moving.html",
    title: "Moving an Old Plugin - Degoog Docs",
    navTitle: "Moving an old plugin",
    icon: "fa-truck-moving",
    source: "src/pages/developer/moving.html",
    description: "Give an old plugin a new version without losing anybody.",
    newSystem: true
  },
  {
    file: "developer-ctx.html",
    title: "ctx - Degoog Docs",
    navTitle: "ctx",
    icon: "fa-list-check",
    source: "src/pages/developer/ctx.html",
    description: "Everything your code is given, in one place.",
    newSystem: true
  },
  {
    file: "developer-engines.html",
    title: "Engines - Degoog Docs",
    navTitle: "Engines",
    icon: "fa-bolt",
    source: "src/pages/developer/engines.html",
    description: "Build custom search backends and compatibility-layer engines."
  },
  {
    file: "developer-transports.html",
    title: "Transports - Degoog Docs",
    navTitle: "Transports",
    icon: "fa-network-wired",
    source: "src/pages/developer/transports.html",
    description: "Customize outgoing HTTP transport behavior and proxy routing."
  },
  {
    file: "developer-themes.html",
    title: "Themes - Degoog Docs",
    navTitle: "Themes",
    icon: "fa-palette",
    source: "src/pages/developer/themes.html",
    description: "Create full UI themes, templates, assets, and theme settings."
  },
  {
    file: "developer-theming-plugins.html",
    title: "Styling Plugins From a Theme - Degoog Docs",
    navTitle: "Styling plugins",
    icon: "fa-wand-magic-sparkles",
    source: "src/pages/developer/theming-plugins.html",
    description: "Restyle components and single plugins from a theme, one CSS file each, with \"toolkit\": 1 in theme.json."
  },
  {
    file: "developer-nojs-themes.html",
    title: "No-JS Themes - Degoog Docs",
    navTitle: "No-JS themes",
    icon: "fa-plug-circle-check",
    source: "src/pages/developer/nojs-themes.html",
    description: "Override templates on the script-free /nojs page from your theme.",
    splitFrom: "developer-nojs.html"
  },
  {
    file: "developer-plugins-themes-store.html",
    title: "Store Repositories - Degoog Docs",
    navTitle: "Store",
    icon: "fa-store",
    source: "src/pages/developer/plugins-themes-store.html",
    description: "Publish plugins, themes, engines, transports, autocomplete providers, favicon providers, and shortcuts."
  },
  {
    file: "developer-autocomplete.html",
    title: "Autocomplete - Degoog Docs",
    navTitle: "Autocomplete",
    icon: "fa-keyboard",
    source: "src/pages/developer/autocomplete.html",
    description: "Build autocomplete providers and rich suggestions."
  },
  {
    file: "developer-favicon.html",
    title: "Favicon Providers - Degoog Docs",
    navTitle: "Favicons",
    icon: "fa-icons",
    source: "src/pages/developer/favicon.html",
    description: "Build favicon providers that return an icon URL or icon bytes."
  },
  {
    file: "developer-aliases.html",
    title: "Aliases - Degoog Docs",
    navTitle: "Aliases",
    icon: "fa-link",
    source: "src/pages/developer/aliases.html",
    description: "Configure bang command aliases and engine shortcuts."
  },
  {
    file: "developer-translations.html",
    title: "Translations - Degoog Docs",
    navTitle: "Translations",
    icon: "fa-language",
    source: "src/pages/developer/translations.html",
    description: "Add locale files and translate third party extensions."
  },
  {
    file: "developer-shortcuts.html",
    title: "Shortcuts - Degoog Docs",
    navTitle: "Shortcuts",
    icon: "fa-arrow-down-a-z",
    source: "src/pages/developer/shortcuts.html",
    description: "Create and package shortcut definitions."
  },
  {
    file: "developer-styling.html",
    title: "Styling - Degoog Docs",
    navTitle: "Styling",
    icon: "fa-swatchbook",
    source: "src/pages/developer/styling.html",
    description: "CSS variables, reusable classes, layout helpers, and theme migration notes."
  },
  {
    file: "developer-design.html",
    title: "Design Guidelines - Degoog Docs",
    navTitle: "Design guidelines",
    icon: "fa-ruler-combined",
    source: "src/pages/developer/design.html",
    description: "The colours, sizes and spaces degoog is built from, and the logo."
  }
];

export const developerOutline = [
  "developer.html",
  {
    title: "The basics",
    icon: "fa-seedling",
    files: [
      "developer-first-extension.html",
      "developer-showing-things.html",
      "developer-settings.html",
      "developer-own-styles.html"
    ]
  },
  "components/index.html",
  {
    title: "When you need it",
    icon: "fa-screwdriver-wrench",
    files: [
      "developer-panels.html",
      "developer-loading-more.html",
      "developer-browser-code.html",
      "developer-images.html",
      "developer-other-languages.html",
      "developer-tabs-and-hooks.html",
      "developer-without-javascript.html"
    ]
  },
  {
    title: "Publishing",
    icon: "fa-box-open",
    files: ["developer-publishing.html", "developer-moving.html", "developer-plugins-themes-store.html"]
  },
  "developer-ctx.html",
  {
    title: "Themes",
    icon: "fa-palette",
    files: ["developer-themes.html", "developer-theming-plugins.html", "developer-nojs-themes.html", "developer-styling.html"]
  },
  {
    title: "Engines and more",
    icon: "fa-bolt",
    files: [
      "developer-engines.html",
      "developer-transports.html",
      "developer-autocomplete.html",
      "developer-favicon.html",
      "developer-shortcuts.html",
      "developer-aliases.html",
      "developer-translations.html"
    ]
  },
  "developer-design.html"
];

export const deprecatedPages = [
  {
    file: "deprecated/developer.html",
    title: "Plugins (deprecated) - Degoog Docs",
    navTitle: "Plugins",
    icon: "fa-puzzle-piece",
    source: "src/pages/deprecated/extension-development.html",
    description: "Plugins written the old way: bang commands, slots, routes, middleware, and search bar actions.",
    was: "developer.html"
  },
  {
    file: "deprecated/developer-nojs.html",
    title: "No-JS for Old Plugins (deprecated) - Degoog Docs",
    navTitle: "No-JS for old plugins",
    icon: "fa-plug-circle-check",
    source: "src/pages/deprecated/nojs.html",
    description: "Opt an old plugin's slot or command into the script-free /nojs page.",
    was: "developer-nojs.html"
  }
];

const component = (group, navTitle, icon, description, file = navTitle.toLowerCase()) => ({
  file: `components/${file}.html`,
  title: `${navTitle} - Degoog Components`,
  navTitle,
  group,
  icon,
  source: `src/pages/components/${file === "index" ? "start" : file}.html`,
  description
});

export const componentPages = [
  component("Components", "Start here", "fa-cubes", "The pieces degoog gives your plugin.", "index"),
  component("Layout", "Card", "fa-square", "A box for one thing."),
  component("Layout", "Grid", "fa-table-cells-large", "Things side by side."),
  component("Layout", "List", "fa-list", "One row under the other."),
  component("Layout", "Table", "fa-table", "Rows and columns."),
  component("Layout", "Facts", "fa-table-list", "Names and their values."),
  component("Layout", "Accordion", "fa-chevron-down", "A row that opens when pressed."),
  component("Forms", "Input", "fa-i-cursor", "A field for one line."),
  component("Forms", "Textarea", "fa-align-left", "A field for longer text."),
  component("Forms", "Select", "fa-caret-down", "A dropdown."),
  component("Forms", "Switch", "fa-toggle-on", "On or off."),
  component("Forms", "Checkbox", "fa-square-check", "A box to tick."),
  component("Tabs and windows", "Tabs", "fa-folder", "A row of tabs, or of links."),
  component("Tabs and windows", "Dialog", "fa-window-maximize", "A window over the page."),
  component("Tabs and windows", "Popover", "fa-message", "A box under a button."),
  component("Small pieces", "Button", "fa-hand-pointer", "A button, or a link that looks like one."),
  component("Small pieces", "Badge", "fa-tag", "A small marker."),
  component("Small pieces", "Icon", "fa-icons", "A Font Awesome icon."),
  component("Small pieces", "Image", "fa-image", "A picture with a size."),
  component("Small pieces", "Notice", "fa-circle-info", "A line that stands out."),
  component("Small pieces", "Loading", "fa-spinner", "While your data is on its way."),
  component("Small pieces", "Progress", "fa-bars-progress", "How far something got."),
  component("Small pieces", "Chart", "fa-chart-line", "Numbers as a line or as bars."),
  component("Small pieces", "Stat", "fa-gauge", "A value with its name."),
  component("Search", "Result", "fa-magnifying-glass", "One search result, looking like degoog's own.")
];

export const componentGroupIcons = {
  Layout: "fa-table-cells-large",
  Forms: "fa-pen-to-square",
  "Tabs and windows": "fa-window-restore",
  "Small pieces": "fa-puzzle-piece"
};

export const movedPages = {
  ...Object.fromEntries(deprecatedPages.map((page) => [page.was, page.file])),
  "deprecated/index.html": "deprecated/developer.html",
  "aliases.html": "developer-aliases.html",
  "autocomplete.html": "developer-autocomplete.html",
  "developer-api.html": "api.html",
  "developer-environment-variables.html": "environment-variables.html",
  "developer-extension-development.html": "developer.html",
  "engines.html": "developer-engines.html",
  "env.html": "environment-variables.html",
  "plugins.html": "developer.html",
  "shortcuts.html": "developer-shortcuts.html",
  "store.html": "developer-plugins-themes-store.html",
  "styling.html": "developer-styling.html",
  "themes.html": "developer-themes.html",
  "translations.html": "developer-translations.html",
  "transports.html": "developer-transports.html"
};

export const allPages = [...userPages, ...developerPages, ...componentPages, ...deprecatedPages];
