# Contributing to Glassload

Follow the [development setup](README.md#start-developing) to start the app on Windows with Node.js 24.

Glassload may stay in the system tray after you close its window. Use **Quit** from its tray menu to stop it. To keep development settings and download history separate from your installed copy, launch with an isolated profile.

```powershell
npm.cmd start -- "--user-data-dir=$env:TEMP\Glassload-dev"
```

The source in `app/` comes from the published `v0.8.3.1` portable build. The development dependency pins the Electron version shipped with that release. That Electron version is outside upstream support.

- `app/main.js` manages the desktop window, tray, and system integration.
- `app/preload.js` exposes desktop actions to the UI.
- `app/engine.js` handles download jobs and the local API.
- `app/ui/` contains the interface, assets, and the bundled liquidGL license.

Fork the repository, create a branch, and open a pull request against `main`. Before submitting, run `npm.cmd run check` from `app/` and try the affected behavior in the desktop app. Include the problem your change solves, how you tested it, and screenshots for visible changes. Open an [issue](https://github.com/c0nfig-acc2/glassload/issues/new/choose) to report a bug or discuss a feature.
