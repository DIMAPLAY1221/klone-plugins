# Klone Launcher Plugin Development Guide

Plugins in Klone Launcher are standalone JavaScript scripts that extend the launcher: add custom tabs, react to events, show notifications, and store their own settings.

## 1. Where Plugins Are Stored

The plugins folder is located in the application data directory (`%APPDATA%/klone-launcher/plugins` or `userData/plugins`).  
You can open it directly from the launcher: **Settings -> Plugins -> Plugins Folder**.

Each plugin is a separate folder inside `plugins/` containing two required files:

```text
plugins/
  my-plugin/
    manifest.json
    index.js
```

## 2. `manifest.json` Format

`manifest.json` describes plugin metadata and its settings schema (the launcher renders them automatically in the **Plugins** section):

```json
{
  "id": "my-plugin",
  "name": "My Plugin",
  "version": "1.0.0",
  "author": "YourName",
  "description": "Short description of what the plugin does.",
  "requiresRestart": false,
  "settings": [
    {
      "key": "greeting",
      "label": "Greeting text",
      "type": "text",
      "default": "Hello from plugin!"
    },
    {
      "key": "notifyOnStart",
      "label": "Show notification on enable",
      "type": "boolean",
      "default": true
    }
  ]
}
```

Supported field types in `settings`:
- `"text"` — text input.
- `"boolean"` — toggle switch.

## 3. Entry Point `index.js`

`index.js` must export an object with `onEnable(api)` and `onDisable()` methods:

```js
module.exports = {
  onEnable(api) {
    // Called when the plugin is enabled or when the launcher starts
    api.notify('Plugin enabled!', 'success');
  },

  onDisable() {
    // Called when the plugin is disabled
  }
};
```

## 4. `KloneAPI` Reference (`api`)

When `onEnable(api)` is called, the plugin receives an `api` object with the following methods:

### Notifications
- `api.notify(message, type?)` — show a toast notification in the launcher. `type`: `'success'` (default) or `'error'`.

### Events
- `api.on(eventName, callback)` — subscribe to a launcher event. Subscriptions are cleaned up automatically when the plugin is disabled.
  - `'tab:change'` — sidebar tab switched (`callback(tabKey)`).
  - `'game:launch'` — Minecraft launch started (`callback(job)`).
  - `'game:exit'` — Minecraft process exited (`callback(job)`).

### Plugin Settings Storage
- `api.storage.get(key, defaultValue)` — get a plugin setting value.
- `api.storage.set(key, value)` — save a plugin setting value.

### Versions & Navigation
- `api.getVersions()` — returns an array of installed versions.
- `api.launchVersion(versionId)` — launches the specified version (returns a `Promise`).
- `api.getActiveTab()` — returns the key of the currently active tab.

### Adding a Custom Hotkey Action
- `api.registerAction({ id, label, run })` — registers an action that users can bind to a hotkey in **Settings -> Hotkeys** (under the **Plugin** tab).
  - `id`: unique action identifier within the plugin.
  - `label`: display name shown in the hotkeys list.
  - `run`: function called when the hotkey is pressed.

### Adding a Custom Tab
- `api.registerTab({ id, title, render })` — adds a new tab to the launcher sidebar.
  - `id`: unique tab identifier within the plugin.
  - `title`: label in the sidebar.
  - `render`: function `() => string` returning HTML markup for the tab content.

### Plugin Localization (`locales/*.json`)
Plugins can provide their own translations by placing JSON files in a `locales/` folder inside the plugin directory:

```text
plugins/
  my-plugin/
    manifest.json
    index.js
    locales/
      en.json
      ru.json
      uk.json
```

Example `locales/en.json`:
```json
{
  "name": "My Plugin",
  "description": "Short description shown in the launcher.",
  "greeting": "Hello from plugin!"
}
```

When the user switches the launcher language, the launcher automatically uses the matching file from `locales/` for plugin UI metadata (such as `description`). Inside `index.js`, use:
- `api.t(key, fallback?)` — returns the translated string for the active launcher language (falls back to `en`, then `ru`, then `fallback` or `key`).
- `api.getLang()` — returns the current launcher language code (e.g. `'en'`, `'ru'`, `'uk'`).

Plugins can only read their own translations and the active language code; they cannot change the launcher's language.

Example plugin with a custom tab:

```js
module.exports = {
  onEnable(api) {
    api.registerTab({
      id: 'hello-tab',
      title: 'My Tab',
      render: () => `
        <div class="rounded-2xl border border-white/10 bg-slate-950/40 p-6">
          <h2 class="text-xl font-bold text-white">Hello from plugin!</h2>
          <p class="mt-2 text-sm text-slate-400">
            Installed versions: ${api.getVersions().length}
          </p>
        </div>
      `
    });
  },
  onDisable() {}
};
```

## 5. Debugging & Reloading

After editing `manifest.json` or `index.js`, you don't need to restart the entire launcher: open **Settings -> Plugins** and click **Reload** (or the reload icon on the plugin card).  
If **Developer Mode** is enabled in settings, a **Debug** button appears with live plugin logs and a JS console.

## 6. Publishing Your Plugin to the Catalog

To make your plugin available in **Settings -> Plugins -> Catalog**:
1. **Fork** the [klone-plugins](https://github.com/DIMAPLAY1221/klone-plugins/fork) repository.
2. Add your plugin folder `plugins/<your-plugin-id>/` containing `manifest.json` and `index.js`.
3. Add an entry for your plugin in `registry.json` at the root of the repository (`id`, `name`, `version`, `author`, `description`).
4. Open a **Pull Request** to the main repository and confirm that you agree with `PLUGIN_RULES.md`.
5. Once reviewed and merged, your plugin will appear in the launcher's catalog for everyone.
